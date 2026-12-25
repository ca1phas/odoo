import sys,json,concurrent.futures as cf
from fixlib import *
from fixlib import _fn
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws'] in sys.argv[2].split(',')]
def one(w):
    h=[]
    try:
        for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,w['id']),w['id'])['nodes']:
            if r.get('detached') or r['type'] in (14,): continue
            d=_fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d)
            j=json.dumps({k:d.get(k) for k in ('filters','operateCondition','fields','conditions','sorts','inputDatas')})
            if sys.argv[1] in j: h.append((r['name'],r['type_name'],r.get('action')))
    except Exception as e: h.append('ERR '+str(e)[:80])
    return w,h
with cf.ThreadPoolExecutor(10) as ex:
    for w,h in ex.map(one,W):
        if h: print(w['id'],w['ws'],'›',w['name'],'|',(w.get('owner') or '')[:10],w.get('modified'),h[:6])
