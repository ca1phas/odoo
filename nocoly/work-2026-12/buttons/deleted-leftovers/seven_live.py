"""the workflows behind the seven, live: what they contain, when they last ran, who calls them now (live versions of the callers).  Read only."""
import sys,json,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from fixlib import *
from fixlib import _ws,_wf,_fn
from seven import SEVEN
def flow(i):
    w=ws_id(SEVEN[i][0]); p=_ws.get_process_by_trigger_id(s,w,i); p=p.get('data',p) if isinstance(p,dict) else p; return i,(p or [{}])[0]
with cf.ThreadPoolExecutor(7) as ex: R=dict(ex.map(flow,SEVEN))
for i,p in R.items():
    print(SEVEN[i],'| workflow',p.get('id'),p.get('name'),'| on',p.get('enabled'))
    if p.get('id'):
        n=_fn.get_nodes(s,p['id']) if hasattr(_fn,'get_nodes') else None
        i_=wf_info(p['id']); print('      last published',i_['last'],i_['by'],'status',i_['status'])
json.dump({i:p.get('id') for i,p in R.items()},open('/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_wf.json','w'))
