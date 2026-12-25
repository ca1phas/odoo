import os
from c18 import *
k=os.environ.get('K','bs'); b=os.environ.get('D','2026-12-31'); yr=b[:4]+'-01-01'
IS={'Income','Other Income','Expenses','Other Expenses','Depreciation','Cost of Revenue'}
rows=[x for x in posted if x['Date']<=b]; B=bal(rows,lambda x:rid(x['Account']))
t=lambda ty,rr=rows: round(sum(f(x['Debit'])-f(x['Credit']) for x in rr if A[rid(x['Account'])]['Type'] in ty),2)
AS={'Receivable','Bank and Cash','Current Assets','Non-current Assets','Fixed Assets','Prepayments'}; LI={'Payable','Current Liabilities','Non-current Liabilities'}
print('ledger assets',t(AS),'liab',-t(LI),'equity accounts',-t({'Equity','Current Year Earnings'}),'result this year',-t(IS,[x for x in rows if x['Date']>=yr]),'earlier',-t(IS,[x for x in rows if x['Date']<yr]))
for x in sorted(lines([s[k]]),key=lambda x:f(x['Sequence'])):
    i=rid(x['Account'])
    if i and '(' not in x['Name'][-16:]:
        d,c=B.get(i,(0,0)); e=d-c if A[i]['Type'] in AS else c-d
        if abs(e-f(x['Balance']))>.005: print('DIFF',x['Name'],'report',x['Balance'],'ledger',round(e,2))
    else: print('  --',x['Name'],x['Balance'],x['Kind'])
for i,(d,c) in B.items():
    if abs(d-c)>.005 and A[i]['Type'] not in IS and i not in [rid(x['Account']) for x in lines([s[k]])]: print('NOT IN REPORT',A[i]['Display Name'],round(d-c,2))
