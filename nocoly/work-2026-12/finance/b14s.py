import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _ws
w=Sheet('Analytic Distributions','FIN-B14','finance'); L='6b2e37f6ee32e0febcf52bb7'
lock(w.id,'FIN-B14','finance')
try:
    r=[x for x in w.rules() if x['ruleId']==L]
    if r:
        r=r[0]; b=w._backup('rules',w.rules())
        _ws.save_control_rule(s,w.id,rule_id=L,name=r['name'],rule_type=2,check_type=0,hint_type=0,filters=r['filters'],rule_items=r['ruleItems'],edit_attrs=['delete'])
        change_log(kind='rule',id=w.id,name=w.name,finding='FIN-B14',lane='finance',steps=[r['name']],what='my own trial lock rule of 17:32 taken away again: a lock does not judge a look-up',backup=b)
    print([x['name'] for x in w.rules()])
    cur=_ws.get_switches(s,w.id); bk=w._backup('switches',cur); lst=[]
    for e in cur:
        x=_ws._switch_wire_fields(e)
        if x['type'] in (28,39): x['state']=False
        if x['type']!=500: lst.append(x)
    s.api_call('Worksheet','BatchEditSwitch',{'worksheetId':w.id,'switchList':lst})
    a={e['type']:(e['state'],e['viewIds']) for e in _ws.get_switches(s,w.id)}; b={e['type']:(e['state'],e['viewIds']) for e in cur}
    print({k:(b.get(k),a[k]) for k in a if a[k]!=b.get(k)})
    change_log(kind='switch',id=w.id,name=w.name,finding='FIN-B14',lane='finance',what='Delete and Batch delete off (before: on in every view); a share is removed from the table of its document',backup=bk,before='state true, viewIds []')
finally: unlock(w.id)
