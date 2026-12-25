"""python3 wfgrep.py <text> [worksheet,worksheet]   which workflows mention a field id (read-only)"""
import json,sys,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); W=[w for w in json.load(open('snap/wfindex.json')) if w['on'] and w['ws'] in sys.argv[2].split(',')]
def one(w):
    hit=[]
    try:
        for r in fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']:
            try: d=json.dumps(fn.get_node_detail(s,w['id'],r['id'],r['type']))
            except Exception: continue
            if sys.argv[1] in json.dumps([x for x in json.loads(d).get('fields',[]) or []]) and '"fields"' in d: hit.append((r['name'],r['type'],r.get('actionId')))
    except Exception as e: return w,['ERR '+str(e)[:80]]
    return w,hit
with cf.ThreadPoolExecutor(12) as ex:
    for w,h in ex.map(one,W):
        if h: print(w['id'],w['ws'],'›',w['name'],w['owner'][:8],w['modified'],h[:4])
