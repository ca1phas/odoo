from fixlib import *
C=Sheet('Contacts','PURCHASE-B18','purchase'); P=Sheet('Purchase Orders','PURCHASE-B18','purchase'); co=json.load(open('purchase-work/b18.co.json')); a,b,r=[co[k] for k in('Received Lines Ordered (Service)','Received on Time (Service)','On-time Rate')]
expr=f'IF(${a}$>0,CONCAT(ROUND(IF(ISBLANK(${b}$),0,${b}$)/${a}$*100,0),"%"),"")'
C.change({'On-time Rate':{'dataSource':json.dumps({'type':'mdfunction','expression':expr,'status':1})}},'empty without deliveries')
x=C.rule('On-time Rate only when goods have come'); g=x['filters'][0]['groupFilters'][0]; g.update(filterType=7,value='',values=[]); C.save_rule(x,'hidden while it is empty')
y=P.rule('On-Time Delivery on a request with a vendor'); g=y['filters'][0]['groupFilters'][0]; f=P.c('On-Time Delivery'); g.update(controlId=f['controlId'],dataType=30); y['name']='On-Time Delivery on a request, when the vendor has delivered before'; P.save_rule(y,'shown until the order is confirmed, when there is a rate')
