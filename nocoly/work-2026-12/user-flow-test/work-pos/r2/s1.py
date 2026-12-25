import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Orders','POS-B11','pos2')
if not [c for c in w.controls if c['controlName']=='Return Transfer']:
    d=copy.deepcopy(w.c('Delivery Transfer'))
    a=d['advancedSetting']
    f={'controlName':'Return Transfer','type':29,'alias':'return_picking_id','dataSource':d['dataSource'],'enumDefault':1,'row':14,'col':0,'size':6,'sectionId':d.get('sectionId',''),
       'fieldPermission':'101','desc':'The transfer that brings back the goods returned on this order, when the order also hands goods over.','advancedSetting':a}
    print(w.add([f],'the transfer of goods that come back on an exchange'))
w.load(); r=w.c('Return Transfer'); print({k:r.get(k) for k in('controlId','row','col','size','fieldPermission','alias','sourceControlId','enumDefault','desc')})
rows={c['controlName']:c['row'] for c in w.controls if 14<=c['row']<9000 and c['controlId']!=r['controlId']}
print(rows)
