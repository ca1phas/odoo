"""E2E-PRJ-B5, the one place that adds up what a project has still to invoice: the lines of all its orders, as Odoo does
   (sale_project/models/project_project.py, _get_sale_order_items_query and _get_profitability_items)"""
from projectr_lib import *
W='6b2b7e6cfde3866cd8093728'
f=Flow(W,'E2E-PRJ-B5',lane='projectr')
P_SOS,P_SO='6b2b0dc13c113f17705fb42e','6b2b404e3c113f1770606fef'
O_ST,O_P,O_PS,O_T='6ab0a847e54d2a34fa4e7b96','6b2b0dc13c113f17705fb42d','6b2b404e3c113f1770606ff0','6b2b297260452c88e5560597'
T_P,T_I='6b201cbbe65be97d24838926','6b2b297260452c88e5560594'
L_O,L_G,L_P,L_T,L_A='6ab0c740e43d174ab37535b1','6b2b40e03c113f177060736a','6b2b296c60452c88e5560576','6b2b297260452c88e5560595','6b2fdb4bee32e0febcf58e9e'
SALE=opt('df9b6145-8288-489c-b823-e572fd22a5cb','Sales Order')
p=val(f,'The project')
asc=[dict(controlId='ctime',controlType=16,isAsc=True)]
t=f.add('The project',MANY,'Its tasks that name an order line',dict(appId=ws_id('Tasks'),appType=1,actionId='400',filters=groups([cond('Tasks',T_P,33,p),cond('Tasks',T_I,31)]),sorts=asc,numberFieldValue=number(1000),execute=True),action='400',ws=ws_id('Tasks'))
tv=val(f,t)
o=f.add(t,MANY,'Its orders',dict(appId=ws_id('Orders'),appType=1,actionId='400',filters=groups([cond('Orders',O_ST,1,SALE),cond('Orders',O_P,33,p)],[cond('Orders',O_ST,1,SALE),cond('Orders',O_PS,33,p)],[cond('Orders',O_ST,1,SALE),cond('Orders',O_T,33,tv)]),sorts=asc,numberFieldValue=number(1000),execute=True),action='400',ws=ws_id('Orders'))
ov=val(f,o); inn=lambda: cond('Order Lines',L_O,33,ov)
f.set('What its orders have still to invoice',dict(appId=ws_id('Order Lines'),reportControlId=L_A,filters=groups([inn(),cond('Order Lines',L_G,32)],[inn(),cond('Order Lines',L_G,33,p)],[inn(),cond('Order Lines',L_P,33,p)],[inn(),cond('Order Lines',L_T,33,tv)])))
f.show(); say(f.check()); 
for n in (t,o,'What its orders have still to invoice'):
    x=f.d(n); say(x['name'],x.get('appId'),x.get('reportControlId'),x.get('reportType'),x.get('nullZero'),(x.get('numberFieldValue') or {}).get('fieldValue'),'|',' OR '.join('('+' & '.join(f"{c['filedValue']} {c['conditionId']} {[(v.get('nodeName') or (v.get('value') or {}).get('value')) for v in c['conditionValues']]}" for c in g)+')' for g in x['filters'][0]['conditions']))
