from fixlib import *
w=Sheet('Order Lines','SALES-G2','sales')
n="Order's Delivery Status (Service)"
if not [c for c in w.controls if c['controlName']==n]:
    b=copy.deepcopy(w.c('Order Status'))
    for k in ('sourceControl','version','lastEditTime','controlId'): b.pop(k,None)
    b.update(controlName=n,sourceControlId='6ab0a9dabd43f55762c78048',alias='order_delivery_status',row=33,col=0,size=6)
    w.add([b],"the delivery status of the line's order, read by Line Invoice Status")
w.load(); c=w.c(n); i=c['controlId']; print(i,c['type'],c['fieldPermission'],c['sourceControlId'],c['dataSource'],c['row'])
st=w.c('Stock line')['controlId']; ls=w.c('Line Invoice Status'); e=ls['dataSource']
old="IF($6ab0c864e43d174ab37535fc$ >= $6ab0c864e43d174ab37535fb$, 2, 0)"
pol='$6b108a767b41a95eb71fd50a$'
d=json.loads(e); assert d['expression'].count(old)==1
new=f'IF($6ab0c864e43d174ab37535fc$ >= $6ab0c864e43d174ab37535fb$, 2, IF(${st}$ == 1 && OR({pol}=="Delivered quantities",{pol}=="已交货数量") && $6ab0c864e43d174ab37535fd$ > 0 && OR(${i}$=="Fully Delivered",${i}$=="已全部交货"), 2, 0))'
d['expression']=d['expression'].replace(old,new)
def ch(c): c['dataSource']=json.dumps(d,ensure_ascii=False)
w.change({'Line Invoice Status':ch},'goods invoiced on delivered quantities count as invoiced when every delivery of the order is finished')
f=Flow('6ab2d2c0a2c872a5c14057fc','SALES-G2','sales')
try:
    S='When an order is created, or its Status or Invoicing Closed changes'
    def g(d): d['assignFieldIds']=d['assignFieldIds']+['6ab0a9dabd43f55762c78048']
    f.set(S,g); f.diff(); f.publish([S],'also starts when Delivery Status changes')
except Exception as x: f.drop(); raise
