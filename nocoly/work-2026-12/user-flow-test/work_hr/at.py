import sys; sys.path[:0]=['.','work_hr']
from rows import *
w=Sheet('Activity Types')
for r in rows('Activity Types'): print(r['rowid'],{c['controlName']:r.get(c['controlId']) for c in w.controls if c['type'] in(2,11,36,6) and r.get(c['controlId']) not in('',None,'0')})
