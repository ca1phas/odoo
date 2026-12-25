from fixlib import *
for w in ('6aa8eb452fe3e8d6b31a6da2','6aa90fc08475f61d4ccd0f8b'):
    f=Flow(w,'MASTER-B10','pos')
    print(json.dumps(f.d('Shops that use it'),ensure_ascii=False)[:1500]); print(json.dumps(f.d('No: it can be archived'),ensure_ascii=False)[:2500])
    unlock(w)
for n in ('Products','Product Variants'):
    S=Sheet(n); print(n,[(c['controlId'],c['controlName'],c['type'],c.get('sourceControlId'),(c.get('sourceControl') or {}).get('type')) for c in S.controls if 'POS' in c['controlName'] or 'Point of Sale' in c['controlName']])
