import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Purchase Order Lines','PURCHASE-B15','purchase')
if any(c.get('alias')=='date_planned' for c in w.controls): raise SystemExit('exists')
n=w.add([{'controlName':'Expected Arrival','type':16,'alias':'date_planned','fieldPermission':'100','desc':'The day these goods are expected: the Order Deadline and the vendor\'s delivery time for this product, or the day entered on the order.','hint':'','enumDefault':0,'required':False,'attribute':0,'size':6,'row':15,'col':1,'dataSource':'','default':'','advancedSetting':{'showformat':'0','showtype':'1','sorttype':'zh'}}],'a day of its own for every order line')
i=list(n.values())[0]; open('purchase-work/b15.id','w').write(i)
w=Sheet('Purchase Order Lines','PURCHASE-B15','purchase')
w.change({i:{'row':15,'col':1,'size':6}},'place beside Reordering Rule')
c=Sheet('Purchase Order Lines').c('Expected Arrival'); print({k:c.get(k) for k in ('controlId','type','alias','fieldPermission','row','col','size','desc','advancedSetting')})
