import sys; sys.path[:0]=['.','work_hr']
from rows import *
w=Sheet('Activities'); f=lambda n:w.c(n)['controlId']; a=Sheet('Applicants'); g=lambda n:a.c(n)['controlId']
nx={}
for r in rows('Activities'):
    ap=json.loads(r.get(f('Applicant')) or '[]')
    if not ap: continue
    ty=json.loads(r.get(f('Activity Types')) or '[]'); ty=ty[0]['name'] if ty else ''
    st=r.get(f('Status')); print(ap[0]['name'][:28],'|',ty,'|',r.get(f('Type creates a calendar event')),'|',st[2:6],r.get(f('Meeting Start')))
    if ty=='Meeting' and 'e57ab284' in st and r.get(f('Meeting Start')): nx.setdefault(ap[0]['sid'],[]).append(r[f('Meeting Start')])
for r in rows('Applicants'):
    v=r.get(g('Next Interview')) or ''; e=min(nx.get(r['rowid'],['']))
    if v[:16]!=e[:16]: print('WRONG',r['rowid'],r[g("Applicant's Name")],v,'should be',e)
