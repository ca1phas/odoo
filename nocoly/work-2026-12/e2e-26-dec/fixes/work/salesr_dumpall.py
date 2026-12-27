"""read-only: the settings of every step of every workflow that is on, one JSON line each, to tmp/salesr/steps.jsonl (heavy parts left out)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn,_clean
D=json.load(open('tmp/salesr/nodes.json')); P='tmp/salesr/steps.jsonl'; done=set()
if os.path.exists(P):
    for l in open(P): j=json.loads(l); done.add((j['w'],j['n']))
WS={ws_id(a) for a in sys.argv[1:]}
jobs=[(i,n) for i,x in D.items() if (not WS or isinstance(x['nodes'],list) and any(q['app'] in WS and q['type'] in (6,7,13) for q in x['nodes'])) and x['on'] and isinstance(x['nodes'],list) for n in x['nodes'] if (n['type']==2 or (not WS and n['type'] in (0,6,7,9,13,14,16)) or (WS and n['app'] in WS and n['type'] in (0,6,7,9,13))) and (i,n['id']) not in done]; print(len(jobs),'to read',flush=True)
h=open(P,'a'); t=time.time(); k=0
def one(j):
    i,n=j
    for a in range(3):
        try: d=_fn.get_node_detail(s,i,n['id'],n['type']); return i,n,_clean(d.get('data',d) or {})
        except Exception: time.sleep(1)
    return i,n,None
with cf.ThreadPoolExecutor(6) as ex:
    for i,n,d in ex.map(one,jobs):
        if d is not None: h.write(json.dumps(dict(w=i,n=n['id'],name=n['name'],type=n['type'],action=n['action'],d=d),ensure_ascii=False)+'\n'); k+=1
        if k%2000==0: h.flush(); print(k,round(time.time()-t),'s',flush=True)
h.close(); print('read',k,round(time.time()-t),'s')
