import sys,json,re,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import s
from hap_cli.core import flow_node as fn
V='6b10cb0be65be97d24808e'; keys=[V+'f4',V+'f5','6b10cb11a62994a5e396e97a','6b10cb11a62994a5e396e97b']
W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]
WS=set(sys.argv[1].split(',')) if len(sys.argv)>1 else None
if WS: W=[w for w in W if w['ws'] in WS]
def strip(d):
    if isinstance(d,dict): return {k:strip(v) for k,v in d.items() if k not in ('controls','flowNodeList','appList','flowNodeAppDtos','addControls','relationControls','flowNodeMap','formulaMap','filedControls','selectNodeObj')}
    if isinstance(d,list): return [strip(x) for x in d]
    return d
def one(w):
    out=[]
    try:
        for r in fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']:
            try: d=fn.get_node_detail(s,w['id'],r['id'],r['type'])
            except Exception: continue
            t=json.dumps(strip(d))
            if any(k in t for k in keys): out.append(r['name'])
    except Exception as e: return w,['ERR '+str(e)[:60]]
    return w,out
with cf.ThreadPoolExecutor(12) as ex:
    for w,o in ex.map(one,W):
        if o: print(w['id'],w['ws'],'|',w['name'],'|',o[:6],flush=True)
