import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Purchase Order Lines','PURCHASE-B7','purchase')
f=copy.deepcopy(w.c('Price After Discount'))
for k in ('controlId','attribute','row','col'): f.pop(k,None)
f.update(controlName='Ordered, Not Billed (Service)',alias='x_purchase__left_to_invoice',dataSource='$6b1fa8ae6833155b66a6261e$-$6b1fa8ae6833155b66a62626$',dot=6,desc='The quantity ordered less the quantity on bills.')
ids=w.add([f],'helper for the list of order lines still to be billed'); fid=list(ids.values())[0]
v=w.view('To Bill'); old=v['filters']; tb=copy.deepcopy(old[2]); left=copy.deepcopy(old[2])
left.update(controlId=fid,filterType=13); 
for x in (tb,left): x['spliceType']=2
G=lambda fs:{"controlId":"","dataType":0,"spliceType":1,"filterType":0,"isGroup":True,"groupFilters":fs,"values":[],"value":"","dynamicSource":[]}
v['filters']=[G(old[:2]),G([tb,left])]
w.save_view(v,['filters'],'Order lines with less billed than ordered are listed too')
print(json.dumps(w.view('To Bill')['filters'])[:1800])
print(fid)
