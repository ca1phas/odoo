import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
w=Sheet('Analytic Distributions','FIN-B14','finance')
import json
print([a for a in dir(w) if not a.startswith('__')])
for c in w.ctrls if hasattr(w,'ctrls') else []: print(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'),c.get('dataSource'))
r=w.rule('posted or cancelled'); print(json.dumps(r)[:1500])
