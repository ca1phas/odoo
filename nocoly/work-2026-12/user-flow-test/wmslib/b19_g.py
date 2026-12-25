from fixlib import *
from fixlib import _ws
L=('MRP-B19','wms'); M=Sheet('Manufacturing Orders',*L); U='6b2e2dc1bb0a1fd6d9c6e88e'; K='6b2e2dc1bb0a1fd6d9c6e890'
print(sorted([(c['row'],c['col'],c['size'],c['controlName'],c['fieldPermission'],(c.get('sectionId') or '')[-4:]) for c in M.controls if 7<=c['row']<9999]))
Q=Sheet('Lots & Serial Numbers',*L); tr=Q.c('Traceability')
ids={n:next((c['controlId'] for c in M.controls if c['controlName']==n),None) for n in('Reference','Product','Quantity','State','End Date','End','Date')}; print(ids,[c['controlName'] for c in M.controls if re.search('date|end|start|quantity',c['controlName'],re.I) and c['row']<9999])
print(json.dumps({k:v for k,v in tr['advancedSetting'].items() if k not in('resultfilters','sorts')}))
