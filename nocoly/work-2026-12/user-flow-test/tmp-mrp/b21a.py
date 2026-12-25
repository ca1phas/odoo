import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
U=Sheet('Unbuild Orders','MRP-B21','mrp'); have=[c['controlName'] for c in U.controls]
S=Sheet('Scrap').c('Lot/Serial Number'); D=Sheet('Stock Move Lines').c('Product Tracking (Service)')
P='6b29ff7460452c88e554e7ff'
new=[]
if 'Lot/Serial Number' not in have:
    a={k:v for k,v in S['advancedSetting'].items()}; a['filters']=S['advancedSetting']['filters'].replace('6ac3276791143e1169ecc24b',P)
    new.append(dict(controlName='Lot/Serial Number',type=29,dataSource='6ac3227691143e1169ecc09f',enumDefault=1,showControls=S.get('showControls'),advancedSetting=a,fieldPermission='111',alias='lot_id',size=6,row=1,col=1,attribute=0,required=False,desc='',hint='The lot or serial number that is taken apart.'))
if 'Product Tracking (Service)' not in have:
    new.append(dict(controlName='Product Tracking (Service)',type=30,dataSource=f'${P}$',sourceControlId='6b29fb6d3c113f17705ed1cb',sourceControlType=11,fieldPermission='011',alias='',size=6,row=20,col=0,attribute=0,advancedSetting=dict(D['advancedSetting'])))
if new: U.add(new,'the lot or serial number to take apart, and a hidden look-up of how the product is tracked')
U.load()
for n in ('Lot/Serial Number','Product Tracking (Service)'):
    c=U.c(n); print(n,c['controlId'],c['type'],c.get('dataSource'),c.get('sourceControlId'),c.get('sourceControlType'),c.get('fieldPermission'),c['row'],c['col'],c.get('alias'),c.get('hint'),c['advancedSetting'].get('filters','')[:300])
