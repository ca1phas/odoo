import json,sys,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); pats=sys.argv[1].split(','); W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]
def one(w):
    hit=[]
    try:
        for r in fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']:
            if r['type'] not in (1,2,6,7,8,9,13,14,16): continue
            try: d=json.dumps(fn.get_node_detail(s,w['id'],r['id'],r['type']))
            except Exception as e: continue
            d=json.loads(d); [d.pop(k,None) for k in ('controls','flowNodeList','filedControls','appList','relationControls')]; d=json.dumps(d)
            p=[x for x in pats if x in d]
            p=[x for x in p if chr(34)+"fieldValueId"+chr(34)+": "+chr(34)+x in d or ("$" in d and "-"+x+"$" in d)]
            if p: hit.append((r['name'],r['type'],p))
    except Exception as e: hit=['ERR '+repr(e)[:80]]
    return w,hit
names=sys.argv[2].lower().split(',') if len(sys.argv)>2 else None
W=[w for w in W if not names or any(n in (w['ws']+' '+w['name']).lower() for n in names)]
print(len(W),'workflows',flush=True)
with cf.ThreadPoolExecutor(6) as ex:
    for w,h in ex.map(one,W):
        if h: print(w['id'],w['ws'],'|',w['name'],h[:6],flush=True)
print('END')
