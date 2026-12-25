from fixlib import *
from fixlib import s
w=Sheet('Contacts'); W=w.id
order=['6aa8a3b34a22ad87b728c502','6b2e176cee32e0febcf5106b','6b2e176cee32e0febcf5106d']; order+=[v['viewId'] for v in w.views() if v['viewId'] not in order]
s.api_call('Worksheet','SortWorksheetViews',{'worksheetId':W,'appId':APP,'viewIds':order})
print([v['name'] for v in w.views()])
def rows(v):
    o=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'viewId':v,'pageIndex':p,'pageSize':200,'status':1,'filterControls':[]}); r=r.get('data',r); r=r if isinstance(r,list) else r['data']; o+=r
        if len(r)<200: return o
        p+=1
al=rows(W); T={'Customers':['Sales Order Count','Invoice Count','Customer Payment Terms','Customer Payment Method','Pricelist'],'Vendors':['Purchase Order Count','Vendor Bill Count','Vendor Payment Terms','Vendor Payment Method','Supplier Currency','Vendor Incoterm','Buyer']}
f=lambda x,n:x.get(w.c(n)['controlId']) not in (None,'','[]','0','0.00',0)
for i,(n,fs) in zip(order[1:3],T.items()):
    exp={x['rowid'] for x in al if f(x,'Active') and any(f(x,q) for q in fs)}; got={x['rowid'] for x in rows(i)}
    print(n,len(exp),len(got),len(exp-got),len(got-exp))
