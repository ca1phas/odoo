#!/usr/bin/env python3
# read-only: the steps one run went through, with notices and errors.   wms_run.py <run id> [all]
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from wms_rows import *
d=s.workflow_call('instance/getHistoryDetail',{'instanceId':sys.argv[1]},method='GET')
print((d.get('process') or {}).get('name'),'|',d.get('title') or '', '| status',d.get('status'), d.get('cause') or '', d.get('causeMsg') or '')
for w in d.get('works',[]):
    n=w['flowNode']; it=(w.get('workItems') or [{}]); last=it[-1]; msg=[str(x.get('opinion') or '') for x in it if x.get('opinion')]
    extra={k:w.get(k) for k in ('status','cause','causeMsg','result','startTime','endTime') if w.get(k) not in (None,'',{},[])}
    print('-',n['name'],'t%s'%n['type'],' '.join(msg)[:400], json.dumps(extra,ensure_ascii=False)[:260] if extra else '')
if len(sys.argv)>2: print(json.dumps(d,ensure_ascii=False)[:6000])
