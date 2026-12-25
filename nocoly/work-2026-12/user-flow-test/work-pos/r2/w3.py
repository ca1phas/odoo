import sys; sys.path.insert(0,'.')
from fixlib import *
RT='6b2e2af84c38d63d3e83f3b4'
f=Flow('6b10e8bf37de72479dccc18e','POS-B11','pos2')
try:
    def two(d):
        g=copy.deepcopy(d['conditions'][0]); g[0].update(filedId=RT,filedValue='Return Transfer'); d['conditions'].append(g)
    f.set('The till order of this transfer',two); print([[ (c['filedValue'],c['conditionId'],c['conditionValues'][0].get('controlId')) for c in g] for g in f.d('The till order of this transfer')['conditions']])
    f.publish(['The till order of this transfer'],'the order also says why the return of an exchange waits')
except Exception as e: print('ERR',repr(e)[:700]); f.drop()
f=Flow('6ae1a07b66b2b750004d3c56','POS-B11','pos2')
try:
    q=f.id('Find POS Order for this Transfer')
    f.set(q,{'executeType':2})
    b=f.add(q,BRANCH,'Is there an order to mark?',extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] in f.added]
    c=[[{'nodeId':q,'nodeName':'Find POS Order for this Transfer','nodeType':7,'appType':1,'actionId':'406','filedId':'rowid','filedValue':'Record ID','sourceType':0,'filedTypeId':2,'enumDefault':0,'conditionId':'7','conditionValues':[]}]]
    f.set(p[0],lambda d:d.update(name='There is one',operateCondition=c)); f.set(p[1],lambda d:d.update(name='None',operateCondition=[]))
    f.show(); f.diff()
    f.publish(['Find POS Order for this Transfer','Is there an order to mark?','There is one','None'],'the return of an exchange ends quietly: the delivery of the order decides Delivered')
except Exception as e: print('ERR',repr(e)[:700]); f.drop()
