import sys; sys.path[:0]=['.','work_hr']
from rows import *
w=Sheet('Departments'); f=lambda n:w.c(n)['controlId']
R=rows('Departments'); by={r['rowid']:r for r in R}
def par(r):
    v=r.get(f('Parent Department')); v=json.loads(v) if v else []; return v[0]['sid'] if v else ''
bad=0
for r in R:
    ch=[r['rowid']]; x=r
    while par(x) and par(x) not in ch: ch.insert(0,par(x)); x=by.get(par(x)) or {}
    e=''.join(i+'/' for i in ch); v=r.get(f('Path (Service)'))
    if v!=e: bad+=1; print('STALE',r[f('Department Name')],r.get(f('Active')),'|',v,'|',e)
print(len(R),'departments',bad,'stale')
