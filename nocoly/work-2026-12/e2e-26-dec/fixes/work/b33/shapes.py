import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33','/tmp/claude-0/s/540252497051/scratchpad/uft']
from q import *; import fixlib, json, concurrent.futures as cf
_fn=fixlib._fn
def det(w,n,t): d=_fn.get_node_detail(s,w,n,t); return d.get('data',d)
def named(w): return {r['name']:r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']}
if __name__=='__main__':
    P='6b2a9e29f628c04aa3aee1be'; N=named(P); 
    for n in ('This run names itself','The order is free for the next run'): print(n, json.dumps(det(P,N[n]['id'],6).get('fields'),ensure_ascii=False)[:700])
    L='6afaa3c41a2680294a2ad934'; N=named(L); d=det(L,N["The product's unit, when the line has none"]['id'],7); print('421',json.dumps({k:v for k,v in d.items() if k in('appId','appType','actionId','executeType','fields','selectNodeId','destroy','random')},ensure_ascii=False)[:900])
    F='6b10b5cd406cffbe8a9f893f'; N=named(F); d=det(F,N['One line after the other']['id'],16); print('SUB',json.dumps({k:v for k,v in d.items() if k not in('processList','controls','appList','flowNodeList') and v not in(None,'',[],{})},ensure_ascii=False)[:900])
    W=[w for w in json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/snap/wfindex.json')) if w['ws']=='Orders' and w['on'] and w['kind']=='record event']
    def st(w):
        try:
            r=[x for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,w['id']),w['id'])['nodes'] if x['type']==0][0]; d=det(w['id'],r['id'],0); return w['name'],d.get('triggerId'),d.get('assignFieldIds')
        except Exception as e: return w['name'],'err',str(e)[:60]
    with cf.ThreadPoolExecutor(8) as ex: R=list(ex.map(st,W))
    print('Orders workflows',len(R),'any-field update triggers:',[r[0] for r in R if r[1] in('2','4') and not r[2]],'errors',[r for r in R if r[1]=='err'][:3])
