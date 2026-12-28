"""E2E-PRJ-B5: a task that gets another order line, or loses it: its project adds up what it has still to invoice"""
from projectr_b5_sub4 import *
from projectr_b3 import branch
W='6b2b3c2afde3866cd8d41ebe'; Q,Y,X,N='Did its order line change?','Yes, it did','Its project adds up what it has still to invoice','No, it did not'
f=Flow(W,'E2E-PRJ-B5',lane='projectr')
def conds(n): return f.d(n).get('conditions') or f.d(n).get('operateCondition')
a,b=conds('It has one'),conds('It has none any more'); say([[(c['filedId'],c['conditionId'],[(v.get('value')) for v in c['conditionValues']]) for c in g] for g in a],[[(c['filedId'],c['conditionId'],[(v.get('value')) for v in c['conditionValues']]) for c in g] for g in b])
if 'go' in sys.argv:
    p=branch(f,'Were they on another one before?',Q,Y,copy.deepcopy(a)+copy.deepcopy(b),N)
    x=f.add(p[0],SUB,X,ws=ws_id('Projects')); f.set(x,{'appId':ws_id('Projects'),'appType':1,'selectNodeId':f.id('Its project'),'executeType':3,'subProcessId':SUBP,'subProcessName':'Project Sub - What a project has still to invoice','nextExecute':True,'fields':[],'executeAllCount':50000})
    for r in f.rows[-6:]: say('  '*r['depth']+r['name'],r['type'])
    say([[(c['filedId'],c['conditionId'],[(v.get('value')) for v in c['conditionValues']]) for c in g] for g in conds(Y)])
    f.publish([Q,Y,X,N],'a task that gets another order line, or loses it: its project adds up what it has still to invoice')
else: f.drop()
