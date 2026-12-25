from fixlib import *
from fixlib import _ws,_rel_ids,_sig,_keys
w=Sheet('Invoices','FIN-B7','finance'); F='6b2e29854c38d63d3e83f346'; R='6b2e29854c38d63d3e83f347'
assert all(c['controlId']!=R for c in w.controls)
lock(w.id,'FIN-B7','finance')
try:
  b=w._backup('fields',w.controls); before={c['controlId']:_sig(c) for c in w.controls}
  ct=copy.deepcopy(w.controls)
  src=next(c for c in ct if c['controlId']=='6ad9e5518b55cec05722026d')
  n={k:copy.deepcopy(v) for k,v in src.items() if k not in('relationControls','sourceControl','deleteTime','lastEditTime')}
  n.update(controlId=R,controlName='Debit Notes',alias='debit_note_ids',desc='The debit notes made from this document.',sourceControlId=F,sourceControlType=2,row=22,col=1,size=6)
  for c in ct:
    if c['controlId']==F: c.update(row=20,col=1,size=6)
  ct.append(n)
  r=_ws.save_controls(s,w.id,_rel_ids(ct),version=w.version); print(str(r)[:150] if isinstance(r,dict) and r.get('code') not in(None,1) else 'saved')
  w.load(); after={c['controlId']:_sig(c) for c in w.controls}
  for i in set(before)|set(after):
    if before.get(i)!=after.get(i): print((after.get(i) or before.get(i))['controlName'],i,_keys(before.get(i,{}),after.get(i,{}))[:6])
  change_log(kind='new fields',id=w.id,name=w.name,finding='FIN-B7',lane='finance',steps=['Debit Notes','Original Invoice Debited'],what='the list of debit notes on the document, both placed',backup=b)
finally: unlock(w.id)
