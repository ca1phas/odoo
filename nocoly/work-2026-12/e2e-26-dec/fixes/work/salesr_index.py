"""read-only: every step of every workflow that is on, with its worksheet and action, to tmp/salesr/nodes.json (one call per workflow)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn,_wf
W=json.load(open('snap/wfindex.json')); ids={w['id']:w for w in W}
for l in open('fixes/changes.jsonl'):
    r=json.loads(l)
    if r.get('kind')=='workflow' and r['id'] not in ids: ids[r['id']]=dict(id=r['id'],name=r.get('name'),ws='?',on=True)
def one(w):
    for k in range(3):
        try:
            raw=_fn.get_nodes(s,w['id']); m=raw.get('flowNodeMap') or (raw.get('data') or {}).get('flowNodeMap') or {}
            return w['id'],[dict(id=i,name=n.get('name'),type=n.get('typeId'),action=n.get('actionId'),app=n.get('appId')) for i,n in m.items()]
        except Exception as e: err=str(e); time.sleep(1)
    return w['id'],err
t=time.time(); out={}
with cf.ThreadPoolExecutor(8) as ex:
    for i,r in ex.map(one,list(ids.values())): out[i]=dict(name=ids[i]['name'],ws=ids[i].get('ws'),on=ids[i].get('on'),nodes=r)
json.dump(out,open('tmp/salesr/nodes.json','w'),ensure_ascii=False); print(len(out),'workflows',sum(isinstance(v['nodes'],list) for v in out.values()),'read',round(time.time()-t),'s')
