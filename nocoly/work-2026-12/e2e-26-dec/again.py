#!/usr/bin/env python3
"""Replay stored flow scripts with new records, to see whether the app does the same again. No agent is needed.
  ./again.py <tag> [FLOW …] [--round N]     replay the flows of the tag's module in the background (round 2 if not said; only flows with a verdict, in their order)
  ./again.py <tag> --wait [-s 540]          watch it; ends when the replay has ended
  Rounds 4.1 and 4.2 leave out a flow whose last two repeats were right (the clean round runs them all); --all repeats it all the same.
  At most seven repeats run at the same moment on this computer (limits.json: slots); the others close their browser and wait.
  ./again.py --table [module …] [--all]     what came out differently from the first test, over all rounds
A flow with a step that worked in the first test and does not now is replayed a second time at once (names x2b): both times wrong = broken now, once = unstable."""
import collections, glob, json, os, re, signal, subprocess, sys, time, urllib.request, urllib.error
signal.signal(signal.SIGPIPE, signal.SIG_DFL)
R=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,R)
MODS='crm sales pos purchase wms mrp service finance hr project master extra dev'.split(); a=sys.argv[1:]
def opt(n,val=True):
    if n not in a: return None
    i=a.index(n)
    if not val: del a[i]; return True
    v=a[i+1]; del a[i:i+2]; return v
rnd=opt('--round') or '2'; secs=min(int(opt('-s') or 240),240); wait=opt('--wait',False); table=opt('--table',False); every=opt('--all',False); work=opt('--work',False); missing=opt('--missing',False)
def first(k):
    """last result of every step in the first test, by the testers"""
    o={}
    for f in glob.glob(f'{R}/results/{k}*.jsonl'):
        if not re.fullmatch(k+r'\d*[a-z]?',os.path.basename(f)[:-6]): continue
        for l in open(f):
            r=json.loads(l); key=(r['flow'],r['no'])
            if key not in o or r['at']>=o[key]['at']: o[key]=r
    return o
def replays(k):
    """{(flow,no): [(round,run,result,row)]}"""
    o=collections.defaultdict(list)
    for d in sorted(glob.glob(f'{R}/rounds/*/'),key=lambda d:float(re.sub(r'[^\d.]','',os.path.basename(d[:-1])) or 0)):
        p=f'{d}{k}.jsonl'
        if os.path.exists(p):
            for l in open(p): r=json.loads(l); o[(r['flow'],r['no'])].append((os.path.basename(d[:-1]),r['run'],r['result'],r))
    return o
if table:
    for k in a or MODS:
        F=first(k); P=replays(k); same=diff=0; out=[]
        for key in sorted(P):
            b=(F.get(key) or {}).get('result','-'); rs=[x for x in P[key] if x[2] not in('looked','skip')]
            if not rs: continue
            if all(x[2]==b for x in rs) and not every: same+=1; continue
            diff+=1; w=next((x for x in rs if x[2]!='pass'),None)
            out.append(f"{key[0]} {key[1]}: first {b} | "+' '.join(f"{x[0]}{'abcdefgh'[x[1]-1] if x[1]>1 else ''}:{x[2]}" for x in rs)+(f" | {(w[3].get('note') or '')[:160]} {'; '.join(c['label']+': '+c['got'][:60]+' ≠ '+c['want'][:60] for c in w[3]['checks'] if not c['pass'])[:260]}" if w else ''))
        if P: print(f'{k}: {same} steps came out the same every time, {diff} not'); print('\n'.join(out))
    sys.exit()
if not a: sys.exit(__doc__)
tag=a.pop(0); k=re.sub(r'\d*[a-z]?$','',tag); k=k if k in MODS else tag
if k not in MODS: sys.exit('The tag must begin with a module: '+' '.join(MODS))
D=f'{R}/rounds/{rnd}'; os.makedirs(D,exist_ok=True); LOG=f'{D}/{tag}.log'; PID=f'{D}/{tag}.pid'
def alive():
    try: os.kill(int(open(PID).read()),0); return True
    except Exception: return False
if wait:
    seen=f'{D}/{tag}.seen'; t0=time.time(); pos=int(open(seen).read()) if os.path.exists(seen) else 0
    while True:
        t=open(LOG).read() if os.path.exists(LOG) else ''
        if len(t)>pos: print(t[pos:].rstrip(),flush=True); pos=len(t); open(seen,'w').write(str(pos))
        if not alive(): print('the replay has ended'); break
        if time.time()-t0>secs: print(f'… still running. ./again.py {tag} --round {rnd} --wait'); break
        time.sleep(3)
    sys.exit()
if not work:
    if alive(): sys.exit(f'A replay of {tag} is running already. ./again.py {tag} --round {rnd} --wait')
    h=open(LOG,'a'); p=subprocess.Popen([sys.executable,'-u',__file__,tag,*a,'--round',rnd,'--work',*(['--all'] if every else [])],stdout=h,stderr=h,start_new_session=True); open(PID,'w').write(str(p.pid)); print(f'started, round {rnd}. ./again.py {tag} --round {rnd} --wait'); sys.exit()
# ---------- the worker
import meter
P=json.load(open(f'{R}/ports.json')).get(tag) if os.path.exists(f'{R}/ports.json') else None; O=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def call(path,body=b'',timeout=30): return json.load(O.open(urllib.request.Request(f'http://127.0.0.1:{P}{path}',data=body,method='POST'),timeout=timeout))
def fresh():
    global P
    subprocess.run([f'{R}/t',tag,'--restart'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=90); P=json.load(open(f'{R}/ports.json'))[tag]
def parts(flow):
    p=f'{R}/tests/{k}/{flow}.js'
    if not os.path.exists(p): return []
    return [x.split('\n',1)[1].strip('\n') if '\n' in x else '' for x in open(p,encoding='utf-8').read().split('// ═══ part ')[1:]]
def play(flow):
    """one replay; returns {step: result}"""
    call('/start',json.dumps(dict(flow=flow,run='new',round=rnd,upto=0,code='\n'.join('{\n'+p+'\n}' for p in parts(flow)))).encode()); t0=time.time(); note=[]
    while time.time()-t0<int(os.environ.get('AGAIN_MAX') or 2700):      # AGAIN_MAX=5400 ./again.py …  gives a flow longer on a busy machine
        r=call('/poll'); note+=[l for l in r.get('lines') or [] if l.startswith('ERROR')]
        if r.get('done'): break
    else: note.append(f"not finished after {int(os.environ.get('AGAIN_MAX') or 2700)//60} minutes"); fresh()
    st=json.load(open(f'{D}/state/{flow}.json')) if os.path.exists(f'{D}/state/{flow}.json') else dict(run=0); got={}
    for l in open(f'{D}/{k}.jsonl') if os.path.exists(f'{D}/{k}.jsonl') else []:
        r=json.loads(l)
        if r['flow']==flow and r['run']==st['run']: got[r['no']]=r['result']
    return got,note,round(time.time()-t0)
V=json.load(open(f'{R}/verdicts/{k}.json'))['flows'] if os.path.exists(f'{R}/verdicts/{k}.json') else []
# not for the lanes: warehouses that stay open; night jobs in two halves (night/evening3.sh, morning3.sh), company switches (steady/switches.sh), mails and e-invoices (steady/mails.sh). The phone (18 to 20) goes by machine since 28 December
ONCE={'E2E-WMS-01',*[f'E2E-NEW-{n:02}' for n in (1,2,3,4,5,6,7,25,26,27,28,*range(31,45))]}
todo=a or [v['id'] for v in V if v['id'] not in ONCE]; F=first(k)
if missing: todo=[f for f in todo if not os.path.exists(f'{D}/{f}.json')]                    # only what this round still lacks
if missing and not todo: sys.exit()
if not todo: sys.exit(f'{k}: no flow has a verdict yet')
def steady(f):
    if every or rnd not in('4.1','4.2'): return False
    r=subprocess.run([sys.executable,f'{R}/steady/progress.py','--is',k,f],capture_output=True,text=True); return r.stdout.strip()=='steady'
out=[f for f in todo if steady(f)]; todo=[f for f in todo if f not in out]
if out: print('steady already, left out:',' '.join(out),flush=True)
if not todo: sys.exit('nothing left to repeat')
import fcntl
def place():
    """one of the places for a repeat; closes the own browser while it waits, because each one holds about 1 GB"""
    told=False
    while True:
        for i in range(int(json.load(open(f'{R}/limits.json')).get('slots',7))):
            h=open(f'{R}/steady/.place{i}','w')
            try: fcntl.flock(h,fcntl.LOCK_EX|fcntl.LOCK_NB); return h,told
            except OSError: h.close()
        if not told: told=True; subprocess.run([f'{R}/t',tag,'--quit'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); print('waits for a free place',flush=True)
        time.sleep(15)
n=0; new=True
for flow in todo:
    why=meter.guard()
    if why: print('STOP',why,flush=True); break
    if not parts(flow): print(flow,'has no script',flush=True); continue
    if steady(flow): print(flow,'is steady by now, left out',flush=True); continue
    seat,waited=place(); new=new or waited
    mem=lambda:int(next(l for l in open('/proc/meminfo') if l.startswith('MemAvailable')).split()[1])/1e6
    while os.getloadavg()[0]>8.5 or mem()<3: time.sleep(20)                                      # on an overloaded machine a repeat proves nothing
    n+=1
    if new or n%4==0: new=False; fresh()                                                               # a fresh browser every few flows: pages grow slow
    base={key[1]:r['result'] for key,r in F.items() if key[0]==flow}; tries=[]
    for turn in (0,1)[:1 if os.environ.get('AGAIN_ONCE') else 2]:      # AGAIN_ONCE=1: no second try, when somebody reads the result at once
        try: got,note,s=play(flow)
        except Exception as e:
            print(flow,'the browser did not answer:',repr(e)[:200],flush=True); fresh(); got,note,s={},[repr(e)[:200]],0
        lost=[x for x,r in base.items() if r=='pass' and got.get(x) in('fail','error','blocked',None)]; won=[x for x,r in base.items() if r in('fail','error','blocked') and got.get(x)=='pass']
        b=subprocess.run([sys.executable,f'{R}/bad.py',k,flow,'--round',rnd],capture_output=True,text=True,timeout=240); bad=[l for l in b.stdout.splitlines() if l.startswith('FAILED')]
        json.dump(dict(flow=flow,round=rnd,turn=turn,at=time.strftime('%Y-%m-%d %H:%M',time.gmtime(time.time()+8*3600)),secs=s,got=got,lost=lost,won=won,note=note,failed=bad),open(f"{D}/{flow}{'b' if turn else ''}.json",'w'),ensure_ascii=False,indent=1)
        tries.append(lost); c=collections.Counter(got.values())
        print(f"{flow}{' again' if turn else ''} {s}s: "+', '.join(f'{v} {q}' for q,v in c.items())+(f' | worked in the first test, not now: {lost}' if lost else '')+(f' | failed in the first test, works now: {won}' if won else '')+(f' | {len(bad)} failed workflow runs: '+' ;; '.join(x[7:240] for x in bad[:3]) if bad else '')+(' | '+' '.join(note)[:300] if note else ''),flush=True)
        if not lost: break
    seat.close()
subprocess.run([f'{R}/t',tag,'--quit'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); print('end of the replay of',k,flush=True)
