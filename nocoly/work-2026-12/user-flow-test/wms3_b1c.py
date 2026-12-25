from fixlib import *
from wms_rows import rows
import collections
w=Sheet('Storage Capacity Lines','WMS-B1','wms3')
w.change({'Product or Package Type (Service)':{'dataSource':json.dumps({'type':'mdfunction','expression':'CONCAT($6b2a311160452c88e55515d0$,$6ac3276c5e337edf2bf1c004$)','status':1})}},'same key without the bar, so the old lines are worked out too')
time.sleep(8); i=w.c('Product or Package Type (Service)')['controlId']; g=collections.Counter()
for r in rows('Storage Capacity Lines'): k=(json.loads(r['6ac3276c5e337edf2bf1c00a'])[0]['name'],r.get(i)); g[k]+=1; print(r['rowid'][:8],k)
print('doubles',[k for k,v in g.items() if v>1])
