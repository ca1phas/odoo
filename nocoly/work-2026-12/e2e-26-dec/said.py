#!/usr/bin/env python3
"""What a workflow told the user, and which steps ran (read-only, from the run history).
   ./said.py --wf <workflow id> --since "2026-12-26 13:00" [--title "words of the record"] [--steps]
   One line per run, oldest first: time | status | record | text of the notices.  --steps adds the names of the steps that ran."""
import json, re, sys
from hap_cli.core.session import Session
from hap_cli.core import instance as I
a=sys.argv[1:]
def opt(n):
    if n in a: i=a.index(n); v=a[i+1]; del a[i:i+2]; return v
wf,since,title=opt('--wf'),opt('--since'),opt('--title')
if not wf or not since: sys.exit(__doc__)
s=Session.load('nocoly')
r=[]
for page in range(1,11):                                    # 50 runs a page: a night job can start several hundred
    got=s.workflow_call('instance/getHistoryList',{'pageIndex':page,'pageSize':50,'processId':wf,'startDate':I._history_moment(since)},method='GET'); got=got if isinstance(got,list) else (got.get('data') or got.get('list') or [])
    r+=got
    if len(got)<50: break
ST={1:'running',2:'done',3:'stopped',4:'failed',5:'waiting'}
rows=[x for x in r if not title or title in (x.get('title') or '')]
for x in sorted(rows,key=lambda x:x.get('createDate') or '')[-8:]:
    d=I.get_history_detail(s,x['id']); W=d.get('works') or []; txt=[]
    for w in W:
        for i in w.get('workItems') or []:
            o=i.get('opinion') or (i.get('workItemLog') or {}).get('content')
            if o and isinstance(o,str) and o not in txt: txt.append(o)
    print(x.get('createDate'),'|',ST.get(x.get('status'),x.get('status')),'|',x.get('title') or '','|',re.sub(r'\s+',' ',' // '.join(txt))[:900] or '-',('| '+' > '.join((w.get('flowNode') or {}).get('name') or '?' for w in W)[:900]) if '--steps' in a else '')
if not rows: print('no run')
