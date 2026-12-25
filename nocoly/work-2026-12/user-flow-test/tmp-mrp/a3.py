import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import flow_node as _fn
W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]
def one(w):
    try:
        ns=_fn.get_nodes(s,w['id']); m=ns.get('flowNodeMap') if isinstance(ns,dict) else None
        rows=_fn.summarize_flow_nodes(ns,w['id'])['nodes']
        out=[]
        for r in rows:
            n=(m or {}).get(r['id'],{})
            if n.get('appId')==sys.argv[1] and str(n.get('actionId')) in sys.argv[2].split(','): out.append((r['name'],r['type'],n.get('actionId')))
        return w,out
    except Exception as e: return w,['ERR '+str(e)[:60]]
with cf.ThreadPoolExecutor(14) as ex:
    for w,o in ex.map(one,W):
        if o and 'ERR' not in str(o): print(w['ws'],'|',w['name'],'|',w['id'],'|',w['owner'],'|',o)
