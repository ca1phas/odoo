from fixlib import *
import collections
from wms_rows import rows
P=[r['6ac32407896787ba36304975'] for r in rows('Package Types')]; print(len(P),'package types, names twice:',[k for k,v in collections.Counter(P).items() if v>1])
w=Sheet('Storage Capacity Lines','WMS-B1','wms3')
f={'controlName':'Product or Package Type (Service)','type':53,'alias':'x_capacity_item','fieldPermission':'011','row':6,'col':0,'size':12,'enumDefault2':2,
 'desc':'Worked out from the product or the package type. A storage category has one capacity line for each.',
 'dataSource':json.dumps({'type':'mdfunction','expression':'CONCAT($6b2a311160452c88e55515d0$,"|",$6ac3276c5e337edf2bf1c004$)','status':1}),
 'advancedSetting':{'analysislink':'1','sorttype':'en','isdecrypt':'1'}}
ids=w.add([f],'hidden key for the unique index: product or package type')
i=list(ids.values())[0]; time.sleep(5)
for r in rows('Storage Capacity Lines'): print(r['rowid'][:8],repr(r.get(i)))
