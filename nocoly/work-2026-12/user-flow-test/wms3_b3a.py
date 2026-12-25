from fixlib import *
w=Sheet('Stock Moves','WMS-B3','wms3'); uf=copy.deepcopy(w.c('Unit Factor (Service)'))
D='6ac322a60e590eb436fe2d92'; U='6b2a0c393c113f17705ed6fe'; prod=w.c('Product Key (Service)')['dataSource']
pf={k:v for k,v in uf.items() if k in('type','row','col','dot','enumDefault','strDefault','fieldPermission','advancedSetting','size')}
pf.update(controlName="Factor of the Product's Unit (Service)",alias='x_product_unit_factor',dataSource=prod,sourceControlId='6b2a24cd60452c88e554f910',sourceControlType=6)
a=w.add([pf],"look-up: the factor of the product's own unit"); P=list(a.values())[0]
print({k:v for k,v in w.c(P).items() if k in('dataSource','sourceControlId','sourceControlType','strDefault','dot')})
q={'controlName':'Demand in Product Unit (Service)','type':53,'alias':'x_product_demand','fieldPermission':'011','row':9999,'col':0,'size':6,'dot':6,'enumDefault2':6,
 'desc':'The demand counted in the unit of the product. The weight and the volume use it.',
 'dataSource':json.dumps({'type':'mdfunction','expression':f'IF(OR(ISBLANK(${U}$),ISBLANK(${P}$)),${D}$,${D}$*${U}$/${P}$)','status':1}),'advancedSetting':{'analysislink':'1','sorttype':'en','dotformat':'1','isdecrypt':'1'}}
b=w.add([q],"the demand in the product's own unit"); print(P,b)
