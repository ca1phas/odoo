from fixlib import *
w=Sheet('Analytic Accounts','PRJ-B13','service'); have={c['controlName']:c['controlId'] for c in w.controls}
CAT='6b20095da62994a5e39a4116'; MANY='6b2a784760452c88e555a4ca'
flt=lambda k: json.dumps([{"controlId":CAT,"dataType":11,"spliceType":1,"filterType":51,"dateRange":0,"dateRangeType":0,"value":"","values":[k],"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":0}])
def roll(n,al,src,k,d):
    c=copy.deepcopy(w.c('Credit, live (Service)')); 
    for x in ('lastEditTime','deleteTime','sourceControl'): c.pop(x,None)
    c.update(controlName=n,alias=al,sourceControlId=src,desc=d); c['advancedSetting']={**c['advancedSetting'],'filters':flt(k)}; return c
def num(n,al,d):
    c=copy.deepcopy(w.c('Credit, all (Service)')); [c.pop(x,None) for x in('lastEditTime','deleteTime')]; c.update(controlName=n,alias=al,desc=d); return c
new=[roll('Credit notes, live (Service)','x_live_credit_notes','6b20095da62994a5e39a4118','5cb7661a-78be-43e1-a925-d52806b6b268','What was given back to customers, added up as the items come in.'),
     roll('Refunds, live (Service)','x_live_refunds','6b20095da62994a5e39a4119','8d766ac0-59f7-4cde-8419-0c494b86ad01','What vendors gave back, added up as the items come in.'),
     num('Credit notes, all (Service)','x_all_credit_notes','What was given back to customers, added up over every item, once there are many.'),
     num('Refunds, all (Service)','x_all_refunds','What vendors gave back, added up over every item, once there are many.')]
new=[c for c in new if c['controlName'] not in have]
if new: w.add(new,'what was given back, to take it off the revenue and the costs of a project')
w=Sheet('Analytic Accounts','PRJ-B13','service'); g=lambda n:w.c(n)['controlId']
back='(($%s$+$%s$)*(1-cMIN(1,$%s$))+($%s$+$%s$)*cMIN(1,$%s$))'%(g('Credit notes, live (Service)'),g('Refunds, live (Service)'),MANY,g('Credit notes, all (Service)'),g('Refunds, all (Service)'),MANY)
fs=[]
for n,al,src,d in (('Revenue for projects (Service)','x_project_revenue','Credit','The revenues of this account, less the credit notes.'),('Costs for projects (Service)','x_project_costs','Debit','The costs of this account, less the refunds.')):
    if n in {c['controlName'] for c in w.controls}: continue
    b=w.c(src); c=copy.deepcopy(b); [c.pop(x,None) for x in('lastEditTime','deleteTime','row','col','sectionId')]
    c.update(controlName=n,alias=al,desc=d,fieldPermission='011',row=9999,dataSource='$%s$-%s'%(b['controlId'],back)); fs.append(c)
if fs: w.add(fs,'revenue and costs of a project: credit notes lower the revenue, refunds the costs')
w=Sheet('Analytic Accounts')
for c in w.controls:
    if c['controlName'] in ('Credit notes, live (Service)','Refunds, live (Service)','Credit notes, all (Service)','Refunds, all (Service)','Revenue for projects (Service)','Costs for projects (Service)'): print(c['controlName'],c['controlId'],c['type'],c['fieldPermission'],c.get('dataSource','')[:330],c.get('sourceControlId'),str(c['advancedSetting'].get('filters',''))[:110])
