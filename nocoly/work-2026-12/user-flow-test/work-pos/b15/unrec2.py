import sys; sys.path.insert(0,'.')
from g7_lib import *
from fixlib import _fn
J=Sheet('Journal Items'); JI=J.id; W2='6b1631c0406cffbe8ae09f6a'; f=Flow(W2,'POS-B15','pos'); nm='An item without a match has no number'
try:
    c=f.id('Which documents follow'); n=f.id(nm); AD,AC,MN,JE=(J.c(x) for x in('Matched as Debit','Matched as Credit','Matching #','Journal Entry'))
    def grp(k): return [cond(n,13,'412',JE,'33',[ref(c,'Which documents follow',k,k,14,12,'102')],nm),cond(n,13,'412',AD,'9',[lit('0')],nm),cond(n,13,'412',AC,'9',[lit('0')],nm),cond(n,13,'412',MN,'7',[],nm)]
    def ch(d): d['filters']=[{'spliceType':1,'conditions':[grp('doc1'),grp('with1')]}]
    f.set(n,ch); d=f.d(n); print(json.dumps(d['filters'][0]['conditions'][0])[:1500]); print([(q['fieldId'][-4:],q.get('isClear')) for q in d['fields']])
    f.publish([nm],'an item without any match left has no matching number')
except BaseException: f.drop(); raise
