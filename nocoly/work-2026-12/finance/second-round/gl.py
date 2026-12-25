from c18 import *
R=lines([s['gl']]); print(len(R)); 
for code in ('210900','210490'):
    rs=sorted([x for x in R if str(int(f(x['Sequence'])))[:6]==code],key=lambda x:f(x['Sequence']))
    L_=[x for x in posted if nm(x['Account'])[:6]==code and x['Date']<='2026-12-31']; 
    print(code,'report rows',len(rs),'ledger items',len(L_),'ledger sum',round(sum(f(x['Debit'])-f(x['Credit']) for x in L_),2),'in Dec',len([x for x in L_ if x['Date']>='2026-12-01']))
    for x in rs[:3]+rs[-2:]: print('  ',x['Name'],x['Date'],x['Number'],nm(x['Partner']),x['Debit'],x['Credit'],x['Running Balance'],x['End Balance'],x['Kind'],x['Sequence'])
    it_ids={rid(x['Item']) for x in rs if x['Item']}; print('  missing',[x['Number'] for x in L_ if x['_id'] not in it_ids],'extra',len(it_ids-{x['_id'] for x in L_}))
    run=0;bad=0
    for x in rs:
        if not x['Item']: continue
        run=round(run+f(x['Debit'])-f(x['Credit']),2); bad+= abs(run-f(x['Running Balance']))>.005
    print('  running wrong',bad,'end',run)
