import sys,json,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import flow_node as _fn
W=[w for w in json.load(open(UAT+"/snap/wfindex.json"))]
from hap_cli.core import workflow as _w
T='6b292ebeee32e0febcef7356'
def one(w):
    try: raw=_fn.get_nodes(s,w['id'])
    except Exception as e: return ('ERR',w['name'],str(e)[:60])
    n=raw.get('flowNodeMap') or raw.get('data',{}).get('flowNodeMap') or {}
    h=[(x.get('name'),x.get('typeId'),x.get('actionId')) for x in n.values() if x.get('appId')==T]
    return (w['id'],w['name'],w['ws'],w['on'],h) if h else None
with cf.ThreadPoolExecutor(12) as p: R=[r for r in p.map(one,W) if r]
for r in R: print(r)
print(len(W))
