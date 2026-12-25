from fixlib import *
from fixlib import _ws,_sig,_rel_ids
F='6b2df3d03c113f177064133b'
w=Sheet('Storage Capacity Lines','WMS-B1','purchase'); lock(w.id,'WMS-B1','purchase')
try:
    w.load(); assert w.c(F)['alias']=='x_capacity_key'
    b=w._backup('fields',w.controls); before={c['controlId']:_sig(c) for c in w.controls}
    r=_ws.save_controls(s,w.id,_rel_ids([copy.deepcopy(c) for c in w.controls if c['controlId']!=F]),version=w.version)
    print(str(r)[:80] if r.get('code') not in (None,1) else 'saved')
    w.load(); after={c['controlId']:_sig(c) for c in w.controls}
    print('gone',[i for i in before if i not in after],'changed',[i for i in after if after[i]!=before.get(i)])
    change_log(kind='fields',id=w.id,name=w.name,finding='WMS-B1',lane='purchase',steps=['One Capacity per Product or Package Type (Service)'],what='my own field of 12:40 taken away again: lane wms3 repaired this finding at the same time with its own key and index',backup=b)
finally: unlock(w.id)
