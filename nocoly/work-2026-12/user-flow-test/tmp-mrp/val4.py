import sys; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from ro import *
f=RO('6b2b1cf6becccd95cfed5a2b'); c=f.code('What it does to the goods since'); i=c.index("mode === 'carry'"); print(c[i:i+7500]); d=f.d('What it does to the goods since'); print([(x['name'],x['value']) for x in d['inputDatas']]); print([(x['fieldId'],x.get('fieldValueId'),x.get('fieldValue')) for x in f.d("Set the product's cost")['fields']])
w=Sheet('Stock Moves','','mrp')
for n in ('Value','Unit Cost','Valuation Amount','Valued Quantity','Unit Price (Service)'): x=w.c(n); print(n,x['type'],x.get('dot'),x.get('unit'))
w=Sheet('Product Variants','','mrp')
for n in ('Cost','Total Value','On Hand','Logged Cost','Replenish: Proposed Quantity (Service)','Tracking (Service)'):
    x=w.c(n); print({k:v for k,v in x.items() if k in ('controlName','type','dot','unit','row','col','size','sectionId','fieldPermission','controlPermissions','advancedSetting','enumDefault','enumDefault2','dataSource','sourceControlId','sourceControlType','hint','desc','alias','strDefault','default','required','disabled')})
w=Sheet('Stock','','mrp')
for n in ('Value','Product Cost'):
    x=w.c(n); print({k:v for k,v in x.items() if k in ('controlName','type','dot','unit','row','col','size','sectionId','fieldPermission','advancedSetting','enumDefault','enumDefault2','sourceControlType','desc','alias','strDefault')})
