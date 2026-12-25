import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Orders','POS-B13','pos')
for c in w.controls:
    if c['type'] in (29,34): print(c['controlId'],c['type'],c['controlName'],c['dataSource'],c.get('viewId'),c.get('enumDefault'),c.get('enumDefault2'),json.dumps(c.get('advancedSetting'))[:500])
    if 'tatus' in c['controlName'] : print(c['controlId'],c['type'],c['controlName'],[(o['key'],o['value']) for o in c.get('options') or []])
for r in w.rules(): print('RULE',r['name'],r['type'],r['disabled'],json.dumps(r['ruleItems'])[:300])
