import os,datetime as dt
from c18 import *
from collections import defaultdict
K=os.environ['K']; D=os.environ['D']; ty=os.environ['T']; rec,=get('Reconciliations'); I={x['_id']:x for x in it}
if os.environ.get('SHOW'): print({q:v for q,v in rec[0].items() if v not in('',[],None)})
due=dt.date.fromisoformat(D); out=defaultdict(lambda:[0]*6)
m=defaultdict(float)
for r in rec:
    d,c=rid(r['Debit Move']),rid(r['Credit Move'])
    if d not in I or c not in I: continue
    day=max(I[d]['Date'],I[c]['Date'])
    if day<=D and I[d]['Status']=='Posted' and I[c]['Status']=='Posted': m[d]-=f(r['Amount']); m[c]+=f(r['Amount'])
for x in posted:
    if A[rid(x['Account'])]['Type']!=ty or x['Date']>D: continue
    left=round(f(x['Debit'])-f(x['Credit'])+m[x['_id']],2)
    if abs(left)<.005: continue
    dd=(due-dt.date.fromisoformat((x['Due Date'] or x['Date'])[:10])).days
    b=0 if dd<=0 else 1 if dd<=30 else 2 if dd<=60 else 3 if dd<=90 else 4 if dd<=120 else 5
    out[nm(x['Partner']) or 'Unknown'][b]+=left*(1 if ty=='Receivable' else -1)
C=['At Date','1-30','31-60','61-90','91-120','Older']; R={x['Name']:x for x in lines([s[K]])}
for n in sorted(set(out)|set(R)):
    e=[round(v,2) for v in out.get(n,[0]*6)]; g=[f(R[n][c]) for c in C] if n in R else None
    if g is None and not any(e): continue
    if g!=e or os.environ.get('W','zzz') in n: print('ok  ' if g==e else 'DIFF',n,'report',g,'ledger',e)
print('sum report',round(sum(f(x['Total']) for x in R.values()),2),'ledger open',round(sum(sum(v) for v in out.values()),2),'accounts',round(sum(f(x['Debit'])-f(x['Credit']) for x in posted if A[rid(x['Account'])]['Type']==ty and x['Date']<=D),2),'rows',len(R))
