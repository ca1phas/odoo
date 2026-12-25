import sys; sys.path[:0]=['.','work_hr']
from rows import *
w=Sheet('Employee Versions'); g=lambda r,n:(r.get(w.c(n)['controlId']) or '')
nm=lambda v:'' if v in('','[]') else ','.join(x['name'] for x in json.loads(v))
R=sorted(rows('Employee Versions'),key=lambda r:(nm(g(r,'Employee')),g(r,'Effective Date')))
for r in R: print(r['rowid'][:8],nm(g(r,'Employee'))[:30],'|',g(r,'Effective Date'),'|',g(r,'Contract Start Date'),'..',g(r,'Contract End Date'),'| act',g(r,'Active'),'|day',g(r,'Effective Day'),'|',g(r,'Contract dates text'))
