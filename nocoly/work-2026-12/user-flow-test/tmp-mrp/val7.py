import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _sig,_rel_ids,_ws
F='WMSB-B6, WMSD-B1, WMSD-B2'
w=Sheet('Product Variants',F,'mrp')
w.change({'Exact Cost (Service)':{'controlName':'Cost Rounding (Service)','alias':'x_valuation__cost_rounding'},
          'Valued Quantity (Service)':{'controlName':'Quantity Difference (Service)','alias':'x_valuation__quantity_difference'}},'renamed: what the exact cost has more than Cost, and what the quantity to value has more than On Hand')
# take back the two hidden formulas made a few minutes ago by this repair (nothing reads them)
mine={'6b2df5314c38d63d3e83c764','6b2df5314c38d63d3e83c765'}
lock(w.id,F,'mrp')
try:
    w.load(); assert not any(i in json.dumps(c) for c in w.controls if c['controlId'] not in mine for i in mine)
    b=w._backup('fields',w.controls); before={c['controlId']:_sig(c) for c in w.controls}
    r=_ws.save_controls(s,w.id,_rel_ids([copy.deepcopy(c) for c in w.controls if c['controlId'] not in mine]),version=w.version)
    print('save',r.get('code') if isinstance(r,dict) else r)
    w.load(); after={c['controlId']:_sig(c) for c in w.controls}
    print('gone',set(before)-set(after)==mine,'others changed',[i for i in after if after[i]!=before.get(i)],len(after))
    change_log(kind='fields',id=w.id,name='Product Variants',finding=F,lane='mrp',what='two hidden formulas made minutes earlier by this same repair taken back (Unit Value, Quantity to Value): they were not needed',backup=b)
finally: unlock(w.id)
