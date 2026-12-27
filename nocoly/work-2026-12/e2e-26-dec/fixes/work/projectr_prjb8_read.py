"""PRJ-B8: every workflow that makes a task or writes Stage, Project, Parent Task or Is Template of one: may it start the noting workflow?"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn,_wf
T='6b201cbb7b41a95eb722c2a8'; NOTE='6b2b7d89fde3866cd806b66e'; sh=Sheet(T); F={sh.c(n)['controlId']:n for n in('Project','Stage','Parent Task','Is Template')}
W=json.load(open('snap/wfindex.json')); W=list(W.values()) if isinstance(W,dict) else W
def one(w):
    try: raw=_fn.get_nodes(s,w['id'])
    except Exception: return None
    if T not in json.dumps(raw): return None
    hit=[]
    for r in _fn.summarize_flow_nodes(raw,w['id'])['nodes']:
        if r.get('detached') or r['type'] not in(ACTION,) : continue
        d=_fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d)
        if d.get('appId')!=T: continue
        f=[F[x['fieldId']] for x in d.get('fields') or [] if x.get('fieldId') in F]
        if f or str(r.get('action'))=='1': hit.append((r['name'],str(r.get('action')),f))
    if not hit: return None
    c=_wf.get_process_config(s,w['id']); return w,hit,c.get('triggerType'),c.get('processIds') or []
c=[w for w in W if w.get('on') in(True,'True')]
with cf.ThreadPoolExecutor(8) as ex: R=[x for x in ex.map(one,c) if x]
for w,h,t,l in R: say(w['id'],w['name'][:62],'| type',t,'| on the list' if NOTE in l else '| NOT on the list' if t==1 else '',len(l),'|',[(n[:34],a,f) for n,a,f in h][:5])
json.dump([(w['id'],w['name'],h,t,l) for w,h,t,l in R],open('fixes/work/projectr_prjb8.json','w'),ensure_ascii=False,indent=1)
