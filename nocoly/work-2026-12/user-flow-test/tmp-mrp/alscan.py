import json,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
IDS={'6b2538fa4c38d63d3e7c9c8e':'AllocReceipt','6b2538fe60452c88e5531195':'AssignedFrom','6b2a0c793c113f17705ed706':'FromThis','6b2c08febb0a1fd6d9c5c8f5':'AllocBatch','6b2a81b44c38d63d3e7f4138':'PrioT','6ac322a60e590eb436fe2d99':'Prio'}
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and (w['ws'] in ('Transfer','Batch Transfers','Stock Moves','Stock Move Lines') or w['ws'] in('otherSubProcess','timer') and w['module'] in ('wms','mrp','purchase','master'))]
print(len(W))
def one(w):
    out=[]
    try: ns=fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']
    except Exception as e: return w,['ERR '+str(e)[:80]]
    for r in ns:
        if r['type'] in (0,1): continue
        try: d=fn.get_node_detail(s,w['id'],r['id'],r['type'])
        except Exception as e: continue
        d=d.get('data',d)
        used={k:v for k,v in d.items() if k in('filters','conditions','operateCondition','inputDatas','sorts','formulaValue')}
        used['fields']=[x for x in d.get('fields') or [] if x.get('fieldValue') or x.get('fieldValueId') or x.get('isClear')]
        u=json.dumps(used); h=[n for i,n in IDS.items() if i in u]
        if h: out.append((r['name'],r['type'],h))
    return w,out
with cf.ThreadPoolExecutor(20) as ex, open('tmp-mrp/alscan.txt','w') as o:
    for x in cf.as_completed([ex.submit(one,w) for w in W]):
        w,h=x.result()
        if h: o.write(f"{w['id']} {w['ws']} > {w['name']} {h}\n"); o.flush()
    o.write('END\n')
