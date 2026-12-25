from fixlib import *
from fixlib import _ws
w=Sheet('Analytic Lines','PRJ-B14','service'); V={v['name']:v['viewId'] for v in w.views()}
cur=_ws.get_switches(s,w.id); bk=w._backup('switches',cur)
lst=[]
for e in cur:
    x=_ws._switch_wire_fields(e)
    if x['type'] in (28,39): x['state']=True; x['viewIds']=[V['Hours to Bill'],V['Not Billed']]
    if x['type']!=500: lst.append(x)
lock(w.id,'PRJ-B14','service')
s.api_call('Worksheet','BatchEditSwitch',{'worksheetId':w.id,'switchList':lst})
a={e['type']:(e['state'],e['viewIds']) for e in _ws.get_switches(s,w.id)}; b={e['type']:(e['state'],e['viewIds']) for e in cur}
print({k:(b.get(k),a[k]) for k in a if a[k]!=b.get(k)})
change_log(kind='switch',id=w.id,name=w.name,finding='PRJ-B14',lane='service',what='Delete and Batch delete only in the views Hours to Bill and Not Billed (before: every view)',backup=bk,before='viewIds []')
unlock(w.id)
