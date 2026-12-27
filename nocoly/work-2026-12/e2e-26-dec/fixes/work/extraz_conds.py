import sys, json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
from fixlib import _fn
N=json.load(open('tmp/salesr/nodes.json')); i=ws_id('Vendor Pricelists')
def walk(o,out):
    if isinstance(o,dict):
        if o.get('filedId') and 'conditionId' in o: out.append((o.get('filedValue'),o.get('conditionId'),[ (v.get('controlName') or v.get('value')) if isinstance(v,dict) else v for v in (o.get('conditionValues') or [])][:2]))
        else:
            for v in o.values(): walk(v,out)
    elif isinstance(o,list):
        for v in o: walk(v,out)
jobs=[(k,v['name'],n) for k,v in N.items() if isinstance(v['nodes'],list) for n in v['nodes'] if n.get('app')==i and n['type'] in (7,13) and n['action'] in ('400','406')]
def one(j):
    d=_fn.get_node_detail(s,j[0],j[2]['id'],j[2]['type']); d=d.get('data',d); o=[]; walk({k:d.get(k) for k in('conditions','operateCondition','filters')},o); return j,o
with cf.ThreadPoolExecutor(6) as ex:
    for j,o in ex.map(one,jobs): print(j[1][:40],'|',j[2]['name'][:24],'|',' ; '.join(f"{a}/{b}/{str(c)[:40]}" for a,b,c in o)[:330])
