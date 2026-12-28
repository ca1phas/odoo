"""steps of one or more runs with their times: fy_run.py <run id> … [-g text]"""
import json,sys
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s=Session.load('nocoly'); a=sys.argv[1:]; g=''
if '-g' in a: i=a.index('-g'); g=a[i+1].lower(); del a[i:i+2]
for rid in a:
    d=I.get_history_detail(s,rid); print('RUN',rid,(d.get('process') or {}).get('name') or d.get('title') or '','|',d.get('createDate'),'->',d.get('completeDate'),'status',d.get('status'))
    last=None
    for w in d.get('works') or []:
        n=(w.get('flowNode') or {}).get('name',''); it=(w.get('workItems') or [{}])[0]; t=(it.get('receiveTime') or '')[11:19]; u=(it.get('operationTime') or '')[11:19]
        if g and g not in n.lower(): continue
        print('  ',t,u if u!=t else '',n)
