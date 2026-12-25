"""who calls these workflows now, as HAP itself says.  Read only."""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from fixlib import *
from seven import SEVEN
W=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_wf.json'))
def callers(p):
    out=None
    for a in({'processId':p},{'id':p}):
        for m in('GET','POST'):
            try: r=s.workflow_call('process/getTriggerProcessList',a,method=m); return r.get('data',r) if isinstance(r,dict) else r
            except Exception as e: out='ERR '+str(e)[:80]
    return out
for i,p in W.items():
    if p: c=callers(p); print(SEVEN[i],p,len(c) if isinstance(c,list) else c,[(x.get('name') or (x.get('process') or {}).get('name'),x.get('enabled')) for x in c] if isinstance(c,list) else '')
