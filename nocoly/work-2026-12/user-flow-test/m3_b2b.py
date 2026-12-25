import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('BoM Lines','MRP-B2','mrp2')
r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}); q=[x for x in r.get('data',r)['queries'] if x['id']=='6b2e405c3c113f17706454d0'][0]
if q['items'][0].get('isGroup'): q['items']=q['items'][0]['groupFilters']
q['items']=[x for x in q['items'] if not x['controlId'].endswith('d377')]
for x in q['items']: x['spliceType']=1
for k in('sourceName','appName','templates'): q.pop(k,None)
s.api_call('Worksheet','SaveQuery',q); change_log(kind='query',id=q['id'],finding='MRP-B2',lane='mrp2',what='one group of conditions, without variant bills')
r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}); q=[x for x in r.get('data',r)['queries'] if x['id']==q['id']][0]
print([(x['controlId'][-4:],x['filterType'],x['emptyRule'],[d['cid'][-4:] for d in x['dynamicSource'] or []]) for x in q['items']])
