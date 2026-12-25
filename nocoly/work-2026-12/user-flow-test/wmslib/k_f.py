import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
L=Sheet('BoM Lines','MRP-B13','wms')
if not [c for c in L.controls if c['controlName']=='Bill Type (Service)']:
    t=copy.deepcopy(L.c('Component Tracking (Service)'))
    bt=Sheet('Bills of Materials').c('BoM Type')
    n={k:v for k,v in t.items() if k in('type','strDefault','fieldPermission','enumDefault','row','col','size','advancedSetting')}
    n.update(controlName='Bill Type (Service)',alias='x_bom__bill_type',dataSource='$6b200b8a050e3b2a11d0d37e$',sourceControlId=bt['controlId'],sourceControlType=11,fieldPermission='011',desc='',hint='')
    L.add([n],'which component lines belong to a set')
c=L.c('Bill Type (Service)'); print({k:c.get(k) for k in('controlId','type','dataSource','sourceControlId','sourceControlType','strDefault','fieldPermission','alias','enumDefault')})
