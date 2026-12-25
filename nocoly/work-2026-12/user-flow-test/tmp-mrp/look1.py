import sys; sys.path.insert(0,'.')
from fixlib import *
import json
for ws in ('Product Variants','Stock'):
    w=Sheet(ws,'WMSD-B1','mrp')
    cs=getattr(w,'ctrls',None) or getattr(w,'controls',None)
    if cs is None: print([k for k in vars(w)]); break
    print('##',ws,len(cs))
    for c in cs:
        print(c['controlId'],c['type'],c['controlName'],c.get('alias'),c.get('fieldPermission'),(c.get('dataSource') or '')[:120],(c.get('sourceControlId') or '')[:30])
