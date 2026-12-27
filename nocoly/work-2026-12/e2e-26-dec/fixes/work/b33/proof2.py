import sys, json
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import instance as I
for iid in ('6b30a568fde3866cd8308825','6b30a5a3fde3866cd83089d1'):
    d=I.get_history_detail(s,iid); d=d.get('data',d); print('==',iid,d.get('createDate'),'status',d.get('status'))
    L=d.get('works') or []
    for w in L[-22 if iid.endswith('825') else 0:]:
        it=(w.get('workItems') or [{}])[0]; print('  ',(w.get('flowNode') or {}).get('name'),'|',it.get('receiveTime','')[11:],'->',(it.get('operationTime') or '')[11:], w.get('subProcessInstanceId') or w.get('childInstanceId') or '')
