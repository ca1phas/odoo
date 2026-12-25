from c18 import *
TY={'Receivable','Payable'}; w=lambda x:nm(x['Partner']) or 'Unknown'
P1=bal([x for x in posted if A[rid(x['Account'])]['Type'] in TY and '2026-12-01'<=x['Date']<='2026-12-31'],w); P0=bal([x for x in posted if A[rid(x['Account'])]['Type'] in TY and x['Date']<'2026-12-01'],w)
R=collections.defaultdict(list)
for x in lines([s['pt']]): R[x['Name']].append(x)
n=0
for k in sorted(set(R)|set(P1)|set(P0)):
    e=[round(P0[k][0]-P0[k][1],2),round(P1[k][0],2),round(P1[k][1],2)]; g=[round(sum(f(x[c]) for x in R.get(k,[])),2) for c in('Initial Balance','Debit','Credit')]
    if e!=g: print('DIFF',k,'report',g,'ledger',e)
    else: n+=1
    if 'TEST UAT FIN' in k: print('  ',k,g,[x['End Balance'] for x in R[k]])
print('same',n,'of',len(R))
