#!/usr/bin/env python3
"""./wmsk_run.py <instance id> [grep]   steps of one workflow run with the record each one worked on"""
import json,sys
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s=Session.load('nocoly'); d=I.get_history_detail(s,sys.argv[1]); g=sys.argv[2] if len(sys.argv)>2 else ''
for w in d.get('works') or []:
    n=(w.get('flowNode') or {}).get('name',''); it=(w.get('workItems') or [{}])[0]
    if g and g.lower() not in n.lower(): continue
    x={k:v for k,v in w.items() if k not in('workItems','flowNode','instanceId','workId') and v not in(None,'',[],{},-1,0,False)}
    print((it.get('receiveTime') or '')[11:19],(it.get('operationTime') or '')[11:19],n,'|',json.dumps(x,ensure_ascii=False)[:420],'|',str(it.get('workItemLog'))[:200])
