import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def show(i,full=()):
    d=s.workflow_call('instance/getHistoryDetail',{'instanceId':i},method='GET'); d=d.get('data',d)
    for w in d.get('works') or []:
        f=w['flowNode']; wi=(w.get('workItems') or [{}])[0]; print('  ',f.get('type'),f.get('name'),'| st',w.get('status'),'|',str(w.get('cause') or '')[:100],'|',str(wi.get('opinion') or '')[:200],'|',{k:(v if not isinstance(v,(dict,list)) else str(v)[:160]) for k,v in w.items() if k in('sourceId','app','multipleLevel') and v} if f.get('name') in full or not full else '')
for i in sys.argv[1:]: print('##',i); show(i)
