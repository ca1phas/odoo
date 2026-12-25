import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def full(ws,rid):
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws_id(ws),'rowId':rid,'getType':1,'appId':APP}); d=d.get('data',d); return json.loads(d['rowData'])
nm=lambda v:[x.get('name') for x in json.loads(v)] if v and str(v).startswith('[') else v
for o in sys.argv[1:]:
    y=full('Orders',o); print(y.get('6ab0a141805aef703286cf7f'),'project',nm(y.get('6b2b0dc13c113f17705fb42d')))
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id('Order Lines'),'viewId':ws_id('Order Lines'),'pageIndex':1,'pageSize':50,'status':1,'filterControls':[{'controlId':'6ab0c740e43d174ab37535b1','dataType':29,'spliceType':1,'filterType':24,'values':[o]}]}); r=r.get('data',r)
    for x in (r.get('data') if isinstance(r,dict) else r):
        z=full('Order Lines',x['rowid']); print('   ',nm(z.get('6ab0c864e43d174ab37535f8')),'| project',nm(z.get('6b2b40e03c113f177060736a')),'| task',nm(z.get('6b2b40e03c113f177060736c')))
