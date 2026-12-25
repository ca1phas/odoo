import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def rows(ws,flt):
    out=[];p=1
    while 1:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'pageIndex':p,'pageSize':100,'status':1,'filterControls':flt}); r=r.get('data',r); r=r.get('data') if isinstance(r,dict) else r
        out+=r; p+=1
        if len(r)<100: return out
P,V,L=ws_id('Products'),ws_id('Product Variants'),ws_id('Order Lines')
f=lambda i:[{'controlId':i,'dataType':29,'spliceType':1,'filterType':8}]
def full(ws,rid):
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':rid,'getType':1,'appId':APP}); d=d.get('data',d); return json.loads(d['rowData'])
prods=rows(P,f('6b2b4041bb0a1fd6d9c2f759')); print('products with a project',len(prods))
pid=[]
for x in prods:
    y=full(P,x['rowid']); print(' ',y.get('6aa8ea0c4a22ad87b728cf0c'),'|',y.get('6b2deb7dbb0a1fd6d9c6b9ae')); pid.append(x['rowid'])
vs=rows(V,[{'controlId':'6aa90c7d4a22ad87b728e9f0','dataType':29,'spliceType':1,'filterType':24,'values':pid}]); print('variants',len(vs)); vid=[]
for x in vs: y=full(V,x['rowid']); vid.append(x['rowid']); print('  v',x['rowid'][:8],y.get('6b2deb7fee32e0febcf4ede4'))
ls=rows(L,[{'controlId':'6ab0c864e43d174ab37535f8','dataType':29,'spliceType':1,'filterType':24,'values':vid}]); print('lines',len(ls))
for x in ls[:12]: y=full(L,x['rowid']); print('  l',x['rowid'][:8],y.get('6b2deb8360452c88e55a231e'),y.get('6b2b40483c113f1770606fd9'))
print('--- by Create on Order = Task')
for x in rows(P,[{'controlId':'6b2b4041bb0a1fd6d9c2f758','dataType':11,'spliceType':1,'filterType':2,'values':['51ed32db-923c-5448-8e28-2200b40aa75b']}]):
    y=full(P,x['rowid']); print(' ',x['rowid'],y.get('6aa8ea0c4a22ad87b728cf0c'),'| project',str(y.get('6b2b4041bb0a1fd6d9c2f759'))[:90],'|',y.get('6b2deb7dbb0a1fd6d9c6b9ae'))
