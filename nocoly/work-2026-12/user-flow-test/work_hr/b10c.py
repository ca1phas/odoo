import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Employee Versions','HR-B10','hr'); A=w.c('Active')['controlId']
g=lambda: (lambda r:r.get('data',r)['queries'])(s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}))
def fx(l):
    for x in list(l):
        if x.get('groupFilters'): fx(x['groupFilters'])
        elif x['controlId']==A and x.get('dynamicSource') and not any(y['controlId']==A and not y.get('dynamicSource') for y in l):
            y=copy.deepcopy(x); y.update(value='1',values=['1'],emptyRule=0,dynamicSource=[]); l.insert(l.index(x),y)
for q in g():
    for x in('sourceName','appName','templates'): q.pop(x,None)
    fx(q['items']); s.api_call('Worksheet','SaveQuery',q); change_log(kind='query',id=q['id'],finding='HR-B10',lane='hr',what='only active versions count')
for q in g(): print([[(y['controlId'][-4:],y['value'],len(y['dynamicSource'])) for y in (x['groupFilters'] or [x])] for x in q['items']])
