import json,sys,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws'] in('Transfer','Stock Moves','Stock Move Lines','Packages','Batch Transfers')]
ids=sys.argv[1:]
def one(w):
    o=[]
    try: N=fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']
    except Exception as e: return [(w['name'],'ERR')]
    for r in N:
        try: t=json.dumps(fn.get_node_detail(s,w['id'],r['id'],r['type']))
        except Exception: continue
        # drop the field catalogue: look only at conditions, fields and inputs
        d=json.loads(t); d=d.get('data',d)
        u=json.dumps([d.get(k) for k in('conditions','operateCondition','filters','fields','inputDatas','assignFieldIds')])
        for i in ids:
            if i in u: o.append((w['name'],r['name'],i[-4:]))
    return o
with cf.ThreadPoolExecutor(10) as ex:
    for o in ex.map(one,W):
        if o: print(o[0][0],'|',sorted({(x[1][:40],x[2]) for x in o if len(x)>2})[:8])
