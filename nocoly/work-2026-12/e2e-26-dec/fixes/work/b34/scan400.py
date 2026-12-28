"""Read-only: every live step that updates or deletes several records (412, 413) whose filter has more than one group of conditions or more than one filter entry"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34')
from rd import *; from rd import _fn
W=[w for w in json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/snap/wfindex.json')) if w['on']]
def nodes(w):
    for k in range(4):
        try:
            raw=_fn.get_nodes(s,w['id']); return w,[r for r in _fn.summarize_flow_nodes(raw,w['id'])['nodes'] if not r.get('detached') and r['type']==13 and str(r.get('action')) in ('400','401','404')]
        except Exception as e: time.sleep(1+k)
    return w,None
with cf.ThreadPoolExecutor(8) as ex: N=list(ex.map(nodes,W))
print('workflows',len(W),'not read',sum(1 for w,n in N if n is None),'steps',sum(len(n or []) for w,n in N),flush=True)
def det(t):
    w,r=t
    for k in range(4):
        try: d=_fn.get_node_detail(s,w['id'],r['id'],13); d=d.get('data',d); return w,r,[(x['spliceType'],[len(g) for g in x['conditions']]) for x in d.get('filters') or []],[[[(y['filedValue'],y['conditionId']) for y in g] for g in x['conditions']] for x in d.get('filters') or []]
        except Exception as e: time.sleep(1+k)
    return w,r,None,None
with cf.ThreadPoolExecutor(8) as ex: R=list(ex.map(det,[(w,r) for w,n in N for r in n or []]))
for w,r,f,c in R:
    if f is None: print('not read',w['name'],r['name']); continue
    if any(len(g)>1 and max(g)>1 for _,g in f): print(w['id'],w['name'][:70],'|',r['name'][:60],r['action'],r['id'],f,json.dumps(c,ensure_ascii=False)[:300],flush=True)
print('done')
