import json,sys,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws'] in sys.argv[2].split(',')]
def one(w):
    h=[]
    try:
        for r in fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']:
            try: d=json.dumps(fn.get_node_detail(s,w['id'],r['id'],r['type']))
            except Exception: continue
            d2=json.loads(d); d2=d2.get('data',d2); d2={k:v for k,v in d2.items() if k in('operateCondition','conditions','filters','fields','inputDatas','code','operateConditionList')}
            if sys.argv[1] in json.dumps(d2): h.append(r['name'])
    except Exception as e: h=['ERR '+str(e)[:50]]
    return w,h
with cf.ThreadPoolExecutor(8) as ex:
    for w,h in ex.map(one,W):
        if h: print(w['ws'],'|',w['name'],w['id'],'|',h[:6])
