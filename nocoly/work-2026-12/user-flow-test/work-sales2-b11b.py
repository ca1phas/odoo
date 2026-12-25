from fixlib import *
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref,branch
F='PRJ-B11'; O='6ab09897e43d174ab3752d7b'; L='6ab0c740e43d174ab37535b2'
ORD='6ab0c740e43d174ab37535b1'; INVL='6ab2dbc2805aef7032e32ae3'; PQ='6b2e356360452c88e55a58fb'; S='6b2e3561bb0a1fd6d9c6ec30'; E_='6b2e3561bb0a1fd6d9c6ec31'
TS='6b2b29543c113f17705ff2d3'; IP='6b108a767b41a95eb71fd50a'
f=Flow('6aed2d6aba9d708102891429',F,'sales2')
try:
    od='6aed2d6fba9d7081028915be'; cnt=f.id('How many lines are there to invoice?')
    f.used={i for i,r in f.nodes.items() if r['type']==PATH}
    ch=f.id('One invoice for each customer?')
    print([ (r['name'],r['id'],r['depth']) for r in f.rows][6:14])
    # 1 nothing is chosen yet
    m=f.add(ch,MANY,'No quantity of a period is left from before',action='412',ws=L)
    print('after add'); f.show() if False else print([ (r['name'],r['depth']) for r in f.rows][6:16])
    f.set(m,{'appId':L,'appType':1,'actionId':'412','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(m,13,ORD,'Orders',29,'33',[ref(od,7,'rowid','Record ID','406')],'412',1),cond(m,13,PQ,'Quantity of the period (Service)',6,'7',[],'412')]]}],'fields':[{'fieldId':PQ,'type':6,'isClear':True}]})
    print(json.dumps(f.d(m))[:1200])
    # 2 a period?
    p=branch(f,m,'Are the hours of a period billed?','Of a period',[[cond(od,7,S,'Timesheets Period: Start Date',15,'7',[],'406'),cond(od,7,E_,'Timesheets Period: End Date',15,'7',[],'406')]],'All hours')
    g=f.add(p[0],MANY,'Its lines billed by hours',action='400',ws=L)
    f.set(g,{'appId':L,'appType':1,'actionId':'400','executeType':2,'numberFieldValue':{'fieldValue':'200'},'filters':[{'spliceType':1,'conditions':[[cond(g,13,ORD,'Orders',29,'33',[ref(od,7,'rowid','Record ID','406')],'400',1),
        cond(g,13,TS,'Track Service',11,'1',[{'value':{'key':'8bc89aea-e65e-5c71-8fc5-588e6795b0af','value':'From timesheets'}}],'400',1),cond(g,13,IP,'Invoicing Policy',11,'1',[{'value':{'key':'fb61acf1-a534-448f-a443-c5470478de1a','value':'Delivered quantities'}}],'400',1),
        cond(g,13,INVL,'Invoiceable line',6,'9',[{'value':'1'}],'400')]]}]})
    u=f.add(g,SUB,'What the hours of the period make on each',ws=L)
    f.set(u,{'appId':L,'appType':1,'selectNodeId':g,'executeType':2,'subProcessId':'','subProcessName':'Sales Sub - The hours of a period on an order line','nextExecute':True,'executeAllCount':50000,'fields':[]})
    sub=f.d(u)['subProcessId']; print('SUB',sub); open('work-sales2-b11.id','w').write(sub)
    f.show()
except BaseException:
    import traceback; traceback.print_exc(); f.drop()
