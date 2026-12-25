from b18v import *
want,O=json.load(open('purchase-work/b18.want.json')); v=P.c('Vendor')['controlId']; st=P.c('Status')['controlId']; cd=P.c('Confirmation Date')['controlId']
for nme in('Beta','TEST QA Vendor','Sinar'):
    for o,(q,t) in want.items():
        r=O[o]
        if nme in str(r.get(v))and '0a9b5b45' in str(r.get(st)): print(nme,r[P.c('Order Reference')['controlId']],q,t,r.get(cd),r.get(st)[:12])
