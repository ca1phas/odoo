"""scan.py <out.json> : details of all steps of the purchase-related workflows"""
import json,sys,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); W=[w for w in json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/snap/wfindex.json')) if w['on'] and (w['ws'] in ('Purchase Orders','Purchase Order Lines','Reordering Rules','Vendor Pricelists','Vendor Bills') or 'urchase' in w['name'] or 'eceipt' in w['name'] or 'request for quot' in w['name'].lower() or 'RFQ' in w['name'])]
def one(w):
    out=[]
    try:
        for r in fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']:
            try: out.append((r['id'],r['name'],r['type'],r.get('actionId'),json.dumps(fn.get_node_detail(s,w['id'],r['id'],r['type']),ensure_ascii=False)))
            except Exception as e: out.append((r['id'],r['name'],r['type'],None,'ERR'))
    except Exception as e: out=[('','ERR',0,None,str(e)[:80])]
    return w,out
with cf.ThreadPoolExecutor(12) as ex: R=list(ex.map(one,W))
json.dump(R,open('/tmp/claude-0/s/904649822862/scratchpad/uat/purchase-work/scan.json','w')); print(len(W),sum(len(o) for _,o in R))
