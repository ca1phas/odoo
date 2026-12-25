import sys
from fixlib import *
for n in sys.argv[1:]:
    w=Sheet(n); print('==',n,w.id)
    for c in sorted(w.ctrls if hasattr(w,'ctrls') else w.controls,key=lambda c:(str(c.get('sectionId')),c['row'],c['col'])):
        print(c['controlId'],c['type'],repr(c['controlName']),c.get('fieldPermission'),'r%s.%s s%s'%(c['row'],c['col'],c.get('size')),(c.get('sectionId') or '')[-5:],(c.get('dataSource') or '')[:30],c.get('alias'))
