import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('Vendor Pricelists','E2E-NEW-B18','extraz')
for c in w.controls: print(c['type'], c['controlId'], repr(c['controlName']), c.get('fieldPermission'), 'req' if c.get('required') else '', (c.get('dataSource') or '')[:24], c.get('alias') or '')
