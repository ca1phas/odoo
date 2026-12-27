from hist2 import *
from collections import defaultdict
P=lambda x: dt.datetime.fromisoformat(x) if x else None
import collections
for w,n in (('6b10b5cd406cffbe8a9f893f','sales'),('6b2a9e29f628c04aa3aee1be','purchase'),('6afaa371714186313dc33390','maker')):
    R=[r for r in runs(w,pages=12)]; by=defaultdict(list)
    for r in R: by[r.get('title')].append(r)
    ov=[];after=[];dur=[]
    for t,l in by.items():
        l.sort(key=lambda r:r['createDate'])
        for a in l:
            if a.get('completeDate'): dur.append(((P(a['completeDate'])-P(a['createDate'])).seconds,t,a['createDate'][5:],a['status']))
        for a,b in zip(l,l[1:]):
            if not a.get('completeDate'): continue
            g=(P(b['createDate'])-P(a['completeDate'])).total_seconds()
            if g<0: ov.append((t,a['createDate'][5:],a['completeDate'][11:],b['createDate'][11:],g))
            elif g<12: after.append((t,a['createDate'][5:],a['completeDate'][11:],b['createDate'][11:]))
    dur.sort(reverse=True)
    print('==',n,'runs',len(R),R[-1]['createDate'][:16],'orders',len(by),'status',dict(collections.Counter(r['status'] for r in R)))
    print(' overlaps',len(ov),ov[:6]); print(' next within 12 s after the end',len(after),after[:6]); print(' longest',dur[:7])
