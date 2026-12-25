# PRJ-B19: a project just made with Copy still names the first one's order line for a moment; the order-line workflow wrote it back after the copy was emptied
from lc import *
import pickle
OWN='6b2dfc484c38d63d3e83ccfe'
f=Flow('6b2b3c36f628c04aa331301f','PRJ-B19','project')
try:
    st=f.id('A project gets another order line'); first=[r['id'] for r in f.rows][1]; had=set(f.nodes)
    b=f.add(st,BRANCH,'Is it a copy that is still being set up?',extra={'gatewayType':2,'moveType':1})
    p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2
    dep={r['id']:r['depth'] for r in f.rows}; order=[r['id'] for r in f.rows]
    a=[x for x in p if order.index(x)<order.index(first) and dep[first]==dep[x]][-1:] ; a=a[0]; o=[x for x in p if x!=a][0]
    me={'nodeId':st,'nodeName':'A project gets another order line','nodeType':0,'appType':1,'actionId':'','filedId':OWN,'filedValue':'Its own record (Service)','filedTypeId':2,'enumDefault':2}
    con=[[{**me,'conditionId':'8','conditionValues':[]}],[{**me,'conditionId':'1','conditionValues':[{'nodeId':st,'nodeName':'A project gets another order line','nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0,'sureNodeId':st}]}]]
    f.set(a,lambda d:d.update(name='No, it stands on its own',operateCondition=con,conditions=con)); f.set(o,lambda d:d.update(name='Yes: it gives the order up in a moment',operateCondition=[],conditions=[]))
    f._read(); f.show()
    print(json.dumps([[(x['filedValue'],x['conditionId'],[v.get('controlId') for v in x['conditionValues']]) for x in g] for g in f.d(a)['conditions']]))
    f.diff(); print(f.check()[1][:200])
    pickle.dump(f.__dict__,open('lc_3.pkl','wb'))
except BaseException: f.drop(); raise
