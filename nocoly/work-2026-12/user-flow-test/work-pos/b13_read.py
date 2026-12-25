import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Payments','POS-B13','pos')
for c in w.controls: print(c['controlId'],c['type'],c['controlName'],c.get('fieldPermission'),(c.get('sourceControlId') or '')[:24], c.get('dataSource','')[:26])
for r in w.rules(): print('RULE',r.get('ruleId'),r['name'],r['type'],r['disabled'],r.get('checkType'))
i=w.info(); i=i.get('data',i); print(i.keys())
for v in w.views(): print('VIEW',v['viewId'],v['name'],v['viewType'],json.dumps(v.get('filters'))[:300])
sp=s.api_call('Worksheet','GetSwitchPermit',{'appId':APP,'worksheetId':w.id}); sp=sp.get('data',sp) if isinstance(sp,dict) else sp
for x in sp: print(x)
for b in w.buttons(): print('BTN',b['name'],b.get('btnId'))
