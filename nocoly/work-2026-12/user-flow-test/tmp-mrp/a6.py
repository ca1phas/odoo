import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
w=Sheet('Unbuild Orders','MRP-B21','mrp'); 
at=[a for a in dir(w) if not a.startswith('__')]; print(at)
C=getattr(w,'ctrls',None) or getattr(w,'controls',None) or getattr(w,'cs',None)
for c in C: print(c['controlName'],c['controlId'],c['type'],c.get('dataSource','')[:26],c['row'],c['col'],c['size'],c.get('fieldPermission'),c.get('alias'),(c.get('sectionId') or '')[-4:])
M=Sheet('Stock Moves','MRP-B21','mrp'); C2=getattr(M,'ctrls',None) or getattr(M,'controls',None) or getattr(M,'cs',None)
for c in C2:
    if c['type'] in(29,34) and re.search('Line|Lot|Detailed|Owner',c['controlName']): print('SM',c['controlName'],c['controlId'],c['type'],c.get('dataSource'))
