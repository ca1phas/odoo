"""python3 laneA/runs.py <workflow id> [n]   the last runs with every step's result, short"""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import instance as I
wid=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 2; full='-f' in sys.argv
r=s.workflow_call('instance/getHistoryList',{'pageIndex':1,'pageSize':n,'processId':wid},method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or [])
for x in r:
    l=x.get('instanceLog') or {}; print('==',x.get('createDate'),'->',x.get('completeDate'),'status',x.get('status'),'|',x.get('title'),'|',l.get('causeMsg'),l.get('nodeName'),x['id'])
    d=I.get_history_detail(s,x['id']); 
    if full: print(json.dumps(d,ensure_ascii=False)[:6000])
    for w in d.get('works') or []:
        fl=w.get('flowNode') or {}; wi=[(i.get('status'),(i.get('instanceLog') or {}).get('causeMsg')) for i in w.get('workItems') or []]
        lg=w.get('instanceLog') or w.get('log') or {}
        print('   ',fl.get('name'),'| type',fl.get('type'),'| st',w.get('status'),(lg or {}).get('causeMsg') or '',(lg or {}).get('cause') or '',wi[:2] if any(b for a,b in wi) else '')
