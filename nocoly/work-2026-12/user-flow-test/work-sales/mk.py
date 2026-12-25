import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn
W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws'] not in('Invoices','Transfer','Stock Moves','Stock Move Lines','POS Orders','POS Order Lines')]
O=ws_id('Orders'); D='6ab0a425805aef703286cfdb'
def one(w):
    out=[]
    try:
        for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,w['id']),w['id'])['nodes']:
            if r['type']==6 and str(r.get('action'))=='1':
                d=_fn.get_node_detail(s,w['id'],r['id'],6)
                if d.get('appId')!=O: continue
                out.append((w['ws'],w['id'],w['name'][:60],r['name'],'date set' if any(f.get('fieldId')==D and (f.get('fieldValue') or f.get('nodeId') or f.get('fieldValueId')) for f in d.get('fields') or []) else 'NO DATE'))
    except Exception as e: return [('ERR',w['id'],type(e).__name__)]
    return out
with cf.ThreadPoolExecutor(12) as ex: R=[x for l in ex.map(one,W) for x in l]
print(len(W)); 
for x in R:
    if x[0]!='ERR': print(x)
print(sum(x[0]=='ERR' for x in R),'not read')
