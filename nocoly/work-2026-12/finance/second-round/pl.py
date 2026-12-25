import os
from c18 import *
k=os.environ['K']; a,b=os.environ['R'].split(); J=os.environ.get('J'); st=os.environ.get('ST','Posted').split(',')
rows=[x for x in it if x['Status'] in st and a<=x['Date']<=b and (not J or x['Journal'].startswith(J))]
IS={'Income','Other Income','Expenses','Other Expenses','Depreciation','Cost of Revenue'}
B=bal([x for x in rows if A[rid(x['Account'])]['Type'] in IS],lambda x:rid(x['Account']))
T=collections.defaultdict(float)
for i,(d,c) in B.items(): T[A[i]['Type']]+=c-d
print('ledger',{x:round(y,2) for x,y in T.items()},'NET',round(sum(T.values()),2))
R=sorted(lines([s[k]]),key=lambda x:f(x['Sequence']))
seen=0
for x in R:
    i=rid(x['Account'])
    if i:
        d,c=B.get(i,(0,0)); e=c-d if A[i]['Type'] in('Income','Other Income') else d-c; seen+=1
        if abs(e-f(x['Balance']))>.005 or os.environ.get('V'): print('' if abs(e-f(x['Balance']))<=.005 else 'DIFF',x['Name'],'report',x['Balance'],'ledger',round(e,2),x['Comparison 1'])
    else: print('  --',x['Name'],x['Balance'],x['Comparison 1'],x['Kind'],x['Level'])
for i,(d,c) in B.items():
    if abs(d-c)>.005 and i not in [rid(x['Account']) for x in R]: print('NOT IN REPORT',A[i]['Display Name'],round(d-c,2))
print('account lines',seen)
