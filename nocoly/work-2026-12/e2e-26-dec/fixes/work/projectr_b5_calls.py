"""E2E-PRJ-B5: who starts the one place that adds up what a project has still to invoice"""
from projectr_lib import *
SUBP='6b2b7e6cfde3866cd8093728'; SUBN='Project Sub - What a project has still to invoice'
P_SOS,P_SO,P_T,P_ST='6b2b0dc13c113f17705fb42e','6b2b404e3c113f1770606fef','6b201cbbe65be97d24838927','6b2b7b60ee32e0febcf24040'
O_P,O_PS,O_T,O_INV='6b2b0dc13c113f17705fb42d','6b2b404e3c113f1770606ff0','6b2b297260452c88e5560597','6ab2cbf2e43d174ab3cd77aa'; T_O='6b2b297260452c88e5560596'
asc=[dict(controlId='ctime',controlType=16,isAsc=True)]
def projects_of(f,after,order):
    """the projects of one order: a list of its tasks, a list of its projects, and the adding up for each"""
    o=val(f,order)
    p=f.add(after,MANY,'Its projects',dict(appId=ws_id('Projects'),appType=1,actionId='400',filters=groups([cond('Projects',P_SOS,33,o)],[cond('Projects',P_SO,33,o)]),sorts=asc,numberFieldValue=number(1000),execute=True),action='400',ws=ws_id('Projects'))
    x=f.add(p,SUB,'What each of them has still to invoice',ws=ws_id('Projects')); f.set(x,{'appId':ws_id('Projects'),'appType':1,'selectNodeId':p,'executeType':3,'subProcessId':SUBP,'subProcessName':SUBN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    for n in ('The project shows it','What its orders have still to invoice','The project'):
        if any(r['name']==n for r in f.nodes.values()): f.remove(n,replaced=True)
def order_sub(w):
    f=Flow(w,'E2E-PRJ-B5',lane='projectr'); st=next(i for i,n in f.nodes.items() if n['type']==START); projects_of(f,st,st); return f
def order_event():
    f=Flow('6b2b7e2bfde3866cd807f8ce','E2E-PRJ-B5',lane='projectr'); st=next(i for i,n in f.nodes.items() if n['type']==START); n=f.nodes[st]
    say('was',json.dumps(f.d(st).get('operateCondition'))[:260]); f.set(st,lambda d: d.update(operateCondition=[[cond('Orders',O_P,31,node=n)],[cond('Orders',O_PS,31,node=n)]]))
    projects_of(f,'Wait until the order has added up',st); return f
def invoice():
    f=Flow('6b2b7e42fde3866cd8086c1a','E2E-PRJ-B5',lane='projectr')
    for n in ('The orders it bills','The orders of the invoice it credits'):
        old=f.d(n)['filters'][0]['conditions'][0]; inv=next(c for c in old if c['filedId']==O_INV); assert len(old)==2
        f.set(n,dict(filters=groups([inv,cond('Orders',O_P,31)],[copy.deepcopy(inv),cond('Orders',O_PS,31)])))
    return f
def night():
    f=Flow('6b2b7e67fde3866cd80928ec','E2E-PRJ-B5',lane='projectr')
    f.set('The projects that have orders',dict(numberFieldValue=number(1000),filters=groups([cond('Projects',P_SOS,31)],[cond('Projects',P_SO,31)],[cond('Projects',P_ST,7)]))); return f
def tell(f):
    f.show(); say('ok to publish',f.check()[0]); 
    for i,x in f.det.items():
        for g in (x.get('filters') or [])+([{'conditions':x['operateCondition']}] if x.get('operateCondition') else []): say('  ',x['name'],':',' OR '.join('('+' & '.join(f"{c['filedValue']} {c['conditionId']} {[(v.get('nodeName') or (v.get('value') or {}).get('value')) for v in c['conditionValues']]}" for c in y)+')' for y in g['conditions']))
if __name__=='__main__':
    a=sys.argv[1]; f=dict(sub1=lambda:order_sub('6b2b7e48fde3866cd808ac16'),sub2=lambda:order_sub('6b2b89b3becccd95cf2b9973'),event=order_event,invoice=invoice,night=night)[a](); tell(f)
    if 'publish' in sys.argv:
        f.publish({'sub1':['Its projects','What each of them has still to invoice','The project','What its orders have still to invoice','The project shows it'],'sub2':['Its projects','What each of them has still to invoice','The project','What its orders have still to invoice','The project shows it'],'event':['An order of a project changes','Its projects','What each of them has still to invoice','The project','What its orders have still to invoice','The project shows it'],'invoice':['The orders it bills','The orders of the invoice it credits'],'night':['The projects that have orders']}[a],
          {'sub1':'every project of the order adds up, also one that is linked by its Sales Order Item','sub2':'every project of the credited order adds up, also one that is linked by its Sales Order Item','event':'it starts for an order that a project names by its Sales Order Item too, and every project of the order adds up','invoice':'the orders of a project that is linked by its Sales Order Item count too','night':'projects that are linked by their Sales Order Item, or that show a figure, are added up too; a thousand instead of a hundred'}[a])
