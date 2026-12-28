"""Ends every repeat safely: each one after the step it is doing now (at most 6 minutes), then its browser.   python3 steady/stop_all.py"""
import subprocess,time,json,glob,os,re,signal
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; os.chdir(R)
def procs():
    o=[]
    for l in subprocess.run(['pgrep','-af','again.py|mrp-chain|lane.py|keeper.sh'],capture_output=True,text=True).stdout.splitlines():
        p,c=l.split(' ',1)
        if 'bash -c' in c or 'stop_all' in c or 'pgrep' in c: continue
        o.append((int(p),c))
    return o
def last():
    L={}
    for q in glob.glob('rounds/4.*/*.jsonl')+glob.glob('rounds/3/*.jsonl'):
        for l in open(q):
            try: x=json.loads(l)
            except Exception: continue
            if x['at']>L.get(x['tag'],('',))[0]: L[x['tag']]=(x['at'],x['flow'],x['no'])
    return L
for p,c in procs():
    if 'again.py' not in c: os.kill(p,signal.SIGTERM); print('ended',c.split('/')[-1][:60])
S=last(); E=time.time()+360; busy=True
while busy and time.time()<E:
    L=last(); busy=False
    for p,c in procs():
        m=re.search(r'again\.py (\S+)',c); t=m and m[1]
        if not t or '--work' not in c: continue
        waiting=not subprocess.run(['pgrep','-f',f'daemon.js {t} '],capture_output=True,text=True).stdout.strip()
        if waiting or L.get(t)!=S.get(t):
            try: os.kill(p,signal.SIGTERM); print('ended',t,'| was waiting for a place' if waiting else '| after '+' step '.join(str(z) for z in L[t][1:]),flush=True)
            except ProcessLookupError: pass
        else: busy=True
    if busy: time.sleep(4)
for p,c in procs():
    try: os.kill(p,signal.SIGTERM); print('ended after six minutes, in the middle of a step:',re.search(r'again\.py (\S+)',c)[1])
    except Exception: pass
time.sleep(2); print('repeats left',len(procs()))
