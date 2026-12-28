from projectr_try import *
r=json.load(open('state/E2E-PRJ-05.json'))['runs']; A={x['id']:x for x in json.load(open('fixes/work/projectr_all.json'))}
for k,q in r.items():
    for n in ('p','p1','p2','refit'):
        if q.get(n) in A: say(k,n,A[q[n]])
p=r[str(max(map(int,r)))]['p2']; say(get('Projects',p,['Name','Still to Invoice','Sales Order'])); go(p)
