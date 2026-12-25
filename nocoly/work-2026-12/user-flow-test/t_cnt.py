from fixlib import *
from fixlib import s
import sys; sys.path.insert(0,'/home/user/odoo/nocoly/build')
w='6aa8a3b34a22ad87b728c4fe'
rows=[];p=1
while True:
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w,'appId':APP,'viewId':w,'pageIndex':p,'pageSize':200,'status':1,'filterControls':[]}); r=r.get('data',r)
    rows+=r if isinstance(r,list) else r.get('data',[]); 
    if len(r if isinstance(r,list) else r.get('data',[]))<200: break
    p+=1
print(len(rows))
S=Sheet('Contacts'); g=lambda x,n:x.get(S.c(n)['controlId'])
for n in ['Vendor Payment Terms','Customer Payment Terms','Salesperson','Buyer','Pricelist','Fiscal Position','Supplier Currency','Vendor Payment Method','Customer Payment Method','Vendor Incoterm','Delivery Method','Sales Order Count','Purchase Order Count','Invoice Count','Vendor Bill Count','Receipt Reminder','Active']:
    print(n, sum(1 for x in rows if g(x,n) not in (None,'','[]','0','0.00',0)), [g(x,n) for x in rows][:3])
