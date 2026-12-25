# runs.py <workflow id> "<since YYYY-MM-DD HH:MM>" [n]: its runs with their steps
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from hap_cli.core.instance import _history_moment as moment
w,since=sys.argv[1],sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 1
r=s.workflow_call('instance/getHistoryList',{'pageIndex':1,'pageSize':10,'processId':w,'startDate':moment(since)},method='GET'); L=r if isinstance(r,list) else (r.get('data') or r.get('list') or [])
print(len(L),'runs')
for x in L[:n]:
    print(x.get('createDate'),x.get('completeDate'),'status',x.get('status'),x.get('title')); d=s.workflow_call('instance/getHistoryDetail',{'instanceId':x['id']},method='GET'); d=d.get('data',d)
    for k in d.get('works') or []: print('   ',k['flowNode'].get('type'),k['flowNode'].get('name'),'st',k.get('status'),(k.get('startDate') or '')[11:],(k.get('endDate') or '')[11:],str(k.get('cause') or '')[:200])
