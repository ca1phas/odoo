from c18 import *
k=sys_k=__import__('os').environ.get('K','tb'); a,b=__import__('os').environ.get('R','2026-12-01 2026-12-31').split()
R=lines([s[k]]); print(len(R),R and {q:v for q,v in R[5].items() if v not in('',[],None,'0.00')})
yr=a[:4]
IS={'Income','Other Income','Expenses','Other Expenses','Depreciation','Cost of Revenue'}
acc=lambda x:rid(x['Account'])
per=bal([x for x in posted if a<=x['Date']<=b],acc)
ini=bal([x for x in posted if x['Date']<a and (A[acc(x)]['Type'] not in IS or x['Date'][:4]==yr)],acc)
seen=set();bad=0
for x in R:
    i=rid(x['Account'])
    if not i: print('no account:',x['Name'],x['Initial Balance'],x['Debit'],x['Credit'],x['End Balance'],x['Kind']);continue
    seen.add(i);e=(round(ini[i][0]-ini[i][1],2),round(per[i][0],2),round(per[i][1],2)); g=(f(x['Initial Balance']),f(x['Debit']),f(x['Credit']))
    if max(abs(p-q) for p,q in zip(e,g))>.005 or abs(g[0]+g[1]-g[2]-f(x['End Balance']))>.005: bad+=1; print('DIFF',x['Name'],'report',g,x['End Balance'],'ledger',e)
for i in set(per)|set(ini):
    if i not in seen and (abs(per[i][0])+abs(per[i][1])+abs(ini[i][0]-ini[i][1])>.005): print('not in report',A[i]['Display Name'],ini[i],per[i])
print('accounts',len(seen),'diff',bad,'ledger period',round(sum(v[0] for v in per.values()),2),round(sum(v[1] for v in per.values()),2),'report',round(sum(f(x['Debit']) for x in R),2),round(sum(f(x['Credit']) for x in R),2),round(sum(f(x['End Balance']) for x in R),2))
