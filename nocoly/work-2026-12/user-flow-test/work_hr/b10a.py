import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Employee Versions','HR-B10','hr'); A=w.c('Active')['controlId']
g=lambda: (lambda r:r.get('data',r)['queries'])(s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}))
def fx(l):
    for x in l:
        if x.get('groupFilters'): fx(x['groupFilters'])
        elif x['controlId']==A: x.update(value='',values=[],emptyRule=1,dynamicSource=[{"rcid":"","cid":A,"staticValue":"","isAsync":False,"type":0}])
for q in g():
    for x in('sourceName','appName','templates'): q.pop(x,None)
    fx(q['items']); s.api_call('Worksheet','SaveQuery',q); change_log(kind='query',id=q['id'],finding='HR-B10',lane='hr',what='runs again when Active changes')
print([json.dumps(q['items']).count(A) for q in g()])
