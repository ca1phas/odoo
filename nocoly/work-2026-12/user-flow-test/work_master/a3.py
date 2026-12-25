from rm import *
def sh(n,s): return [x for x in RM[n]['sheets'] if x['sheetName']==s][0]
e=sh('Employee','Employees'); print('Employee sees on Employees:',[(f['fieldName'],f['type']) for f in e['fields'] if not f['notRead'] and f['type'] not in(22,52,30,34) ][:70])
print('those three types',[(f['fieldName'],f['type']) for f in e['fields'] if f['fieldName'] in('Visa & Work Permit','Private Address','Work permit end text')])
for n in('Timesheets - Own Timesheets','Employee','Timesheets - All Timesheets','Sales Manager','Expenses - Team Approver','Project Administrator'):
    s=sh(n,'Analytic Lines'); print(n,'Analytic Lines hidden:',[f['fieldName'] for f in s['fields'] if f['notRead']])
import re
P=re.compile('margin|profit|cost|revenue|amount|invoiced|bill',re.I)
for n in('Project User','Employee','Timesheets - Own Timesheets','Purchase User'):
    s=sh(n,'Projects'); print(n,'Projects visible money fields:',[f['fieldName'] for f in s['fields'] if not f['notRead'] and P.search(f['fieldName'])])
s=sh('Employee','Monthly Timesheets') if 0 else None
for n in('Administrator','Operator','Developer','Member'):
    r=RM[n]; print(n,'members',[ (u if isinstance(u,str) else u.get('fullname') or u.get('name') or str(u)[:80]) for u in r.get('userIds') or []][:6], 'desc',(r.get('description') or '')[:120])
print('Member invoices/payments/orders views:',{x:[v['viewName'] for v in sh('Member',x)['views'] if v['canRead']] for x in('Invoices','Payments','Orders')})
d=json.load(open('btnnow.json'))
for k,v in d.items():
    for b in v if isinstance(v,list) else []:
        if (byid[k]['name'],b['name']) in(('POS Configs','Open Session'),('Products','Compute Cost from Bill'),('POS Configs','Consolidate Orders'),('Journals','Consolidate Invoices'),('Work Centers','Block'),('Reconciliations','Unreconcile'),('Companies','Test Connection')): print(byid[k]['name'],b['name'],{x:str(b.get(x))[:70] for x in('btnId','clickType','writeObject','writeType','workflowId','relationControl','updateTime','desc')})
