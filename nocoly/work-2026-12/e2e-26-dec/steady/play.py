#!/usr/bin/env python3
"""Plays flows of a module by machine with new records and counts them as a repeat (rounds/<round>/<module>.jsonl, state rounds/<round>/state/<FLOW>.json). For the flows that again.py leaves out: night halves, company switches, mails.
  steady/play.py <tag> <FLOW> … [--round 5] [--parts all|1|2|2-] [--same] [--tries 3] [--upto N] [--no-place]
  steady/play.py <tag> --look < script.js      runs a script without a flow (used to read and put back settings)
--parts   which parts of the script (all) · --same   goes on in the run that stands there, with its records; without it a new run begins
--tries   Steps that ended in ERROR or blocked (a slow page, no wrong value) are done once more, up to this many turns. As soon as a step FAILed (a wrong value) nothing is done again. Steps that passed are never done again.
Takes one of the places of the repeats (limits.json: slots) and waits for it 10 minutes at most, longer only while the company switches run (steady/.switches.lock).
Ends with the number of flows that are not right."""
import datetime,fcntl,json,os,re,subprocess,sys,time,urllib.request
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MODS='crm sales pos purchase wms mrp service finance hr project master extra'.split(); O=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def say(*x): print((datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=8)).strftime('%H:%M'),*x,flush=True)
def module(tag): k=re.sub(r'\d*[a-z]?$','',tag); return k if k in MODS else sys.exit('The tag must begin with a module: '+' '.join(MODS))
def fresh(tag): subprocess.run([f'{R}/t',tag,'--restart'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=120); return json.load(open(f'{R}/ports.json'))[tag]
def close(tag): subprocess.run([f'{R}/t',tag,'--quit'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=60)
def call(P,path,body=b''): return json.load(O.open(urllib.request.Request(f'http://127.0.0.1:{P}{path}',data=body,method='POST'),timeout=30))
def parts(k,flow,which='all'):
    p=[x.split('\n',1)[1].strip('\n') for x in open(f'{R}/tests/{k}/{flow}.js',encoding='utf-8').read().split('// ═══ part ')[1:]]
    if which=='all': return p
    a,_,b=which.partition('-'); return p[int(a)-1:(int(b) if b else len(p)) if '-' in which else int(a)]
def steps(text): return sorted({int(x) for x in re.findall(r'\bT\.(?:step|skip|judge)\((\d+)',text)})
def results(k,rnd,flow):
    f=f'{R}/rounds/{rnd}/state/{flow}.json'; run=json.load(open(f))['run'] if os.path.exists(f) else 0; g={}
    if os.path.exists(f'{R}/rounds/{rnd}/{k}.jsonl'):
        for l in open(f'{R}/rounds/{rnd}/{k}.jsonl'):
            x=json.loads(l)
            if x['flow']==flow and x['run']==run: g[x['no']]=x
    return run,g
def switching():
    """do the company switches run now?"""
    h=open(f'{R}/steady/.switches.lock','a')
    try: fcntl.flock(h,fcntl.LOCK_SH|fcntl.LOCK_NB); return False
    except OSError: return True
    finally: h.close()
def stop():
    """the reason to stop, as the other tools ask for it (usage of the plan, HAP runs); '' = go on"""
    sys.path.insert(0,R)
    try: import meter; return meter.guard()
    except Exception as e: say('the meter could not be read:',repr(e)[:120]); return ''
def place():
    t0=time.time(); told=False
    while time.time()-t0<600 or switching():
        if not switching():
            for i in range(int(json.load(open(f'{R}/limits.json')).get('slots',7))):
                h=open(f'{R}/steady/.place{i}','w')
                try: fcntl.flock(h,fcntl.LOCK_EX|fcntl.LOCK_NB); return h
                except OSError: h.close()
        if not told: told=True; say('waits for a free place')
        time.sleep(10)
    say('no free place in 10 minutes: goes on without one'); return None
def play(tag,flow,rnd='5',which='all',same=False,tries=3,upto=0,longest=3600,P=None):
    """one flow; answers True when every step of these parts passed"""
    why=stop()
    if why: say('STOP',why,'|',flow,'was not started'); return False
    k=module(tag); os.makedirs(f'{R}/rounds/{rnd}/state',exist_ok=True); code=parts(k,flow,which); want=[n for n in steps('\n'.join(code)) if not upto or n<=upto]; P=P or fresh(tag)
    if same and not results(k,rnd,flow)[0]: say(flow,f'has no run in round {rnd} to go on with'); return False
    for turn in range(tries):
        call(P,'/start',json.dumps(dict(flow=flow,run='same' if same or turn else 'new',round=rnd,upto=upto,code='\n'.join('{\n'+p+'\n}' for p in code))).encode()); t0=time.time(); note=[]
        while time.time()-t0<longest:
            try: r=call(P,'/poll')
            except Exception as e: note.append('the browser did not answer: '+repr(e)[:120]); P=fresh(tag); break
            note+=[l[:260] for l in r.get('lines') or [] if re.match(r'ERROR|COMPANY|STILL|clean-up|orders of others|the switch stays',l) or 'put back' in l]
            if r.get('done'): break
        else: note.append(f'not finished after {longest//60} minutes'); P=fresh(tag)
        run,g=results(k,rnd,flow); left=[n for n in want if (g.get(n) or {}).get('result')!='pass']
        say(flow,f'run {run}',f'{round(time.time()-t0)} s:',' '.join(f"{n}{(g.get(n) or dict(result='--'))['result'][:2]}" for n in want),*note[:4])
        for n in left: x=g.get(n) or {}; say('   ',n,x.get('result') or 'not reached',(x.get('note') or '')[:200],'; '.join(f"{c['label']}: {c['got'][:90]} (wanted {c['want'][:70]})" for c in x.get('checks') or [] if not c['pass'])[:400])
        if not left: return True
        if any((g.get(n) or {}).get('result')=='fail' for n in left) or turn+1>=tries: return False      # a wrong value is a wrong value: nobody tries again until it is right
        say('   once more:',left); P=fresh(tag)
def look(tag,code,secs=280):
    """runs a script in a fresh browser without a flow, also when the tests are told to stop (the putting back of settings must never be refused)"""
    P=fresh(tag); call(P,'/start',json.dumps(dict(look=True,flow='',code=code)).encode()); t0=time.time()
    while time.time()-t0<secs:
        r=call(P,'/poll')
        for l in r.get('lines') or []: print(l,flush=True)
        if r.get('done'): return True
    print(f'not finished after {secs} s'); return False
if __name__=='__main__' and sys.argv[2:3]==['--look']: sys.exit(not look(sys.argv[1],sys.stdin.read()))
if __name__=='__main__':
    a=sys.argv[1:]
    def opt(n,val=True):
        if n not in a: return None
        i=a.index(n)
        if not val: del a[i]; return True
        v=a[i+1]; del a[i:i+2]; return v
    rnd=opt('--round') or '5'; which=opt('--parts') or 'all'; same=opt('--same',False); tries=int(opt('--tries') or 3); upto=int(opt('--upto') or 0); free=opt('--no-place',False)
    if len(a)<2: sys.exit(__doc__)
    seat=None if free else place(); bad=[f for f in a[1:] if not play(a[0],f,rnd,which,same,tries,upto)]; close(a[0]); say(f'{len(a)-1-len(bad)} of {len(a)-1} flows right',' '.join(bad)); sys.exit(len(bad))
