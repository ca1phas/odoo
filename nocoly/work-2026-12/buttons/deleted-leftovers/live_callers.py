"""every workflow of the app, live, one light call each: does a step name one of the seven buttons or their workflows?  Read only."""
import sys,json,time,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from fixlib import *
from fixlib import _wf
from seven import SEVEN
S='/tmp/claude-0/s/904649822862/scratchpad/'; W=json.load(open(S+'buttons/seven_wf.json')); NAME={**{i:'button '+' › '.join(n) for i,n in SEVEN.items()},**{p:'workflow of '+' › '.join(SEVEN[i]) for i,p in W.items() if p}}
L=_wf.get_process_list(s,APP,page_size=5000); L=L if isinstance(L,list) else L['data']; t0=time.time()
def one(x):
    for k in range(5):
        try: r=s.workflow_call('flowNode/get',{'processId':x['id'],'count':1000},method='GET'); t=json.dumps(r,ensure_ascii=False); break
        except Exception as e: err=e; t=None; time.sleep(.4*(k+1))
    if t is None: return x,'ERR '+str(err)[:60],0,0
    r=r.get('data',r) if isinstance(r,dict) else r; m=r.get('flowNodeMap') or {}; return x,[NAME[i] for i in NAME if i in t and i!=x['id'] and not(W.get(i)==x['id'])],len(m),sum(1 for n in m.values() if n.get('typeId')==16 and n.get('subProcessId'))
with cf.ThreadPoolExecutor(10) as ex: R=list(ex.map(one,L))
err=[r for r in R if isinstance(r[1],str)]; print(len(L),'workflows read in',round(time.time()-t0),'s; not readable',len(err),'| steps',sum(r[2] for r in R),'| sub-process steps that name what they call',sum(r[3] for r in R))
for x,h,n,q in R:
    if not isinstance(h,str) and [k for k in h if k]: print('  ',x['name'],'| on',x['enabled'],'| names',h)
