import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Employee Versions','HR-B10','hr'); sub=w.c(sys.argv[1])['controlId']
r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}); r=r.get('data',r)
for q in r['queries']:
    q=copy.deepcopy(q); q['configs'][0]['subCid']=sub
    for x in('sourceName','appName','templates'): q.pop(x,None)
    s.api_call('Worksheet','SaveQuery',q); change_log(kind='query',id=q['id'],finding='HR-B10',lane='hr',what='source field '+sys.argv[1])
r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}); r=r.get('data',r); print([(q['controlId'],q['configs'],len(q['items'])) for q in r['queries']])
