from fixlib import *
w=Sheet('Contacts','MASTER-B6',lane='master')
for v in w.views(): print(json.dumps({k:x for k,x in v.items() if x not in ('',None,[],{},False)},ensure_ascii=False)[:1800]);print()
for c in w.ctrls if hasattr(w,'ctrls') else w.controls:
    print(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'))
