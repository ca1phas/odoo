import sys; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/odoo/nocoly/build')
from fixlib import *
def rows(ws):
    out=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'filterControls':[],'status':1}); r=r.get('data',r) if isinstance(r,dict) else r
        r=r.get('data',r) if isinstance(r,dict) else r; out+=r; p+=1
        if len(r)<200: return out
S=Sheet('Task Stage Changes'); c=lambda n:S.c(n)['controlId']
R=rows(ws_id('Task Stage Changes')); print('lines',len(R))
import collections
rel=lambda v:[x.get('name') for x in json.loads(v or '[]')]
A=collections.Counter();B=collections.Counter();TP=collections.Counter()
for r in R:
    st=(rel(r.get(c('Stage'))) or ['-'])[0]; ch=float(r.get(c('Change')) or 0)
    if str(r.get(c('Task archived (Service)'))) =='1': continue
    A[st]+=ch
    k=(str(r.get(c('Project is a template (Service)'))),str(r.get(c('Task is a template (Service)'))))
    TP[k]+=1
    if '1' not in k: B[st]+=ch
print('before',dict(A));print('after',dict(B));print(TP)
W=Sheet('Tasks'); k=lambda n:W.c(n)['controlId']; C=collections.Counter()
for r in rows(ws_id('Tasks')):
    if any(str(r.get(k(n)))=='1' for n in ('Is Template','Project is a template (Service)','Main task is a template (Service)','Archived')): continue
    C[(rel(r.get(k('Stage'))) or ['-'])[0]]+=1
print('tasks now, all states',dict(C)); print('per stage id New',collections.Counter(x['sid'][:6] for r in R for x in json.loads(r.get(c('Stage')) or '[]') if x.get('name')=='New'), 'lines without task',sum(1 for r in R if not rel(r.get(c('Task')))))
