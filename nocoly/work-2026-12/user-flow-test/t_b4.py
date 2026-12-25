from fixlib import *
f=Flow('6ab3667394093ab76be367ea','MASTER-B4',lane='master')
f.show()
w=Sheet('Activity Plan Launches','MASTER-B4',lane='master')
for c in w.ctrls if hasattr(w,'ctrls') else w.controls:
    print(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'),c.get('row'),c.get('desc') or c.get('hint'))
