import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
o=Sheet('Stock Moves','MRP-B22','mrp').c('Product Tracking (Service)')
w=Sheet('BoM Lines','MRP-B22','mrp')
k=w.c('Component key'); print({x:k.get(x) for x in('row','col','size','sectionId','fieldPermission','attribute')})
n={x:copy.deepcopy(o[x]) for x in('type','enumDefault','sourceControlId','sourceControlType','strDefault','advancedSetting') if x in o}
n.update(controlName='Component Tracking (Service)',dataSource='$6b200b8a050e3b2a11d0d377$',fieldPermission='011',size=6,row=k['row'],col=k.get('col') or 0,sectionId=k.get('sectionId') or '',desc='',hint='')
w.add([n],'a hidden look-up of how the component is tracked')
c=Sheet('BoM Lines','MRP-B22','mrp').c('Component Tracking (Service)'); print(c['controlId'],c['type'],c['dataSource'],c['sourceControlId'],c['fieldPermission'],c['strDefault'])
