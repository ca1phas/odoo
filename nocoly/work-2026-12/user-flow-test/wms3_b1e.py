from wms3_idx import *
from wms_rows import rows
import collections
rm_index('Storage Capacity Lines','6b2df6de4c38d63d3e83c7a3','WMS-B1')
w=Sheet('Storage Capacity Lines','WMS-B1','wms3')
w.change({'Product or Package Type (Service)':{'controlName':'Category and Product or Package Type (Service)','desc':'Worked out from the storage category and its product or package type. A category has one capacity line for each.','alias':'x_capacity_key','dataSource':json.dumps({'type':'mdfunction','expression':'CONCAT($6ac3276c5e337edf2bf1c00a$,"|",$6b2a311160452c88e55515d0$,$6ac3276c5e337edf2bf1c004$)','status':1})}},'the category is part of the key, so one field carries the unique index')
time.sleep(8); i='6b2df38fee32e0febcf4f5ae'; R=rows('Storage Capacity Lines'); g=collections.Counter(r.get(i) for r in R); print(len(R),[k for k,v in g.items() if v>1],list(g)[:4])
for k in range(8):
    if not idx(w.id): break
    time.sleep(8)
add_index('Storage Capacity Lines',['Category and Product or Package Type (Service)'],'One capacity per product or package type','WMS-B1',sparse=True)
