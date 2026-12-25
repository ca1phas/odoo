import sys; sys.path.insert(0,'.')
from g7_lib import *
from fixlib import _fn
J=Sheet('Journal Items'); JI=J.id; W2='6b1631c0406cffbe8ae09f6a'; f=Flow(W2,'POS-B15','pos')
try:
    c=f.id('Which documents follow'); g=f.id('Take them off'); nm='An item without a match has no number'; MD,MC,MN,JE=(J.c(x) for x in('Matched Debits','Matched Credits','Matching #','Journal Entry'))
    n=f.add(g,MANY,nm,None,action='412',ws=JI)
    def grp(k): return [cond(n,13,'412',JE,'33',[ref(c,'Which documents follow',k,k,14,12,'102')],nm),cond(n,13,'412',MD,'32',[],nm),cond(n,13,'412',MC,'32',[],nm),cond(n,13,'412',MN,'7',[],nm)]
    save(W2,n,13,nm,{'appId':JI,'appType':1,'actionId':'412','executeType':2,'filters':[{'spliceType':1,'conditions':[grp('doc1'),grp('with1')]}],'fields':[{'fieldId':MN['controlId'],'type':2,'enumDefault':2,'isClear':True}]})
    d=det(W2,n,13); print(json.dumps([[[(x['filedId'][-4:],x['conditionId'],[v.get('controlId') for v in x.get('conditionValues') or []]) for x in y] for y in g_['conditions']] for g_ in d['filters']]),[(q['fieldId'][-4:],q.get('isClear')) for q in d['fields']])
    f.show()
    if 'pub' in sys.argv: f.publish([nm],'an item without any match left has no matching number')
    else: f.drop()
except BaseException: f.drop(); raise
