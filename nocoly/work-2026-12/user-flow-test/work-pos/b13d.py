import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Payments','POS-B13','pos')
r=w.rule('A payment of a paid order keeps'); print(json.dumps(r['filters'][0]['groupFilters'][0]))
v=w.view('All'); print(json.dumps({k:x for k,x in v.items() if k not in('controls',)})[:2500])
e=Sheet('Expenses','POS-B13','pos'); v=e.view('To Approve'); print(json.dumps(v.get('filters'))[:900]); print(sorted(v['advancedSetting'].items())[:20])
