from fixlib import *
P=Sheet('Payment Terms','FIN-B6',lane='finance'); I=Sheet('Invoices','FIN-B6',lane='finance'); L=Sheet('Invoice Lines','FIN-B6',lane='finance')
def clone(c,**k):
    c=copy.deepcopy(c); [c.pop(x,None) for x in ('controlId','sourceControl','lastEditTime')]; c.update(k); return c
have=lambda w,n:[c['controlId'] for c in w.controls if c['controlName']==n]
N='Discount taken off the tax base (Service)'
rt=P.c('Reduced tax'); 
if not have(P,N):
    src=I.c('Prices include tax')
    e='IF(AND($%s$==1,$%s$=="Always (upon invoice)"),$%s$,0)'%(P.c('Early Discount')['controlId'],rt['controlId'],P.c('Discount %')['controlId'])
    P.add([clone(src,controlName=N,alias='x_invoicing__tax_base_discount',dot=2,dataSource=json.dumps({'type':'mdfunction','expression':e,'status':1}))],'The discount that is taken off the tax base at once: Reduced tax Always (upon invoice)')
pid=have(P,N)[0]
lp=L.c("Invoice's prices include tax")
print({k:lp[k] for k in ('type','dataSource','sourceControlId','sourceControlType','strDefault','enumDefault')})
if not have(I,N):
    I.add([clone(lp,controlName=N,alias='x_invoicing__tax_base_discount',dataSource='$'+I.c('Payment Terms')['controlId']+'$',sourceControlId=pid,sourceControlType=53)],"The document's terms take their discount off the tax base at once")
iid=have(I,N)[0]
M="Document's discount off the tax base (Service)"
if not have(L,M):
    L.add([clone(lp,controlName=M,alias='x_invoicing__doc_tax_base_discount',sourceControlId=iid,sourceControlType=53)],"The document's terms take their discount off the tax base at once")
mid=have(L,M)[0]
if not have(L,N):
    L.add([clone(L.c('Prices include tax'),controlName=N,alias='x_invoicing__tax_base_discount',dot=2,dataSource=f'${mid}$*1')],"The document's terms take their discount off the tax base at once")
print(pid,iid,mid,have(L,N))
