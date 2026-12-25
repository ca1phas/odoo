import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Employee Versions','HR-B10','hr'); E_=w.c('Employee')['controlId']
g=lambda: (lambda r:r.get('data',r)['queries'])(s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}))
def fx(l):
    for x in l:
        if x.get('groupFilters'): fx(x['groupFilters'])
        elif x.get('dynamicSource'):
            x['emptyRule']=1
            if x['dynamicSource'][0]['cid']=='current-rowid': x['dynamicSource'][0]['cid']='rowid'
for q in g():
    for x in('sourceName','appName','templates'): q.pop(x,None)
    fx(q['items']); s.api_call('Worksheet','SaveQuery',q); change_log(kind='query',id=q['id'],finding='HR-B10',lane='hr',what='leaves out the record itself with Record ID; empty values are ignored')
for q in g(): print(q['controlId'],json.dumps(q['items']).count('current-rowid'),json.dumps(q['items']).count('"emptyRule": 1'))
for n in('One active version per employee and day','Contracts of an employee do not overlap'):
    r=w.rule(n); l=r['filters'][0]['groupFilters']
    if not any(x['controlId']==E_ for x in l): x=copy.deepcopy(l[0]); x.update(controlId=E_,dataType=29,filterType=8,value='',values=[]); l.append(x); w.save_rule(r,'only with an employee')
