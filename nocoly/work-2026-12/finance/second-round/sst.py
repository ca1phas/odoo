import os
from c18 import *
k=os.environ['K'];a,b=os.environ['R'].split()
G=collections.defaultdict(lambda:[0,0,0])
for x in posted:
    if a<=x['Date']<=b:
        for g in [t.strip() for t in (x['Tax Grids'] or '').split(',') if t.strip()]: G[g][0]+=f(x['Debit'])-f(x['Credit']); G[g][1]+=1
for x in sorted(lines([s[k]]),key=lambda x:f(x['Sequence'])):
    if f(x['Taxable Sales']) or f(x['Tax Payable']) or f(x['Balance']) or os.environ.get('V'): print(x['Name'][:75],'|',x['Taxable Sales'],'|',x['Tax Payable'],'|',x['Kind'],x['Value'],x['Value 2'],x['Sign'],x['Factor'],x['Sums into'])
for g in sorted(G): print('GRID',g,round(G[g][0],2),G[g][1])
t=[x for x in posted if a<=x['Date']<=b and nm(x['Account'])[:6] in('470200','440700')]
print('470200 in period dr-cr',round(sum(f(x['Debit'])-f(x['Credit']) for x in t),2))
