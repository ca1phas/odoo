from c18 import *
b=[x for x in posted if A[rid(x['Account'])]['Type']=='Bank and Cash' and x['Date'][:7]=='2026-12']
print([k for k in b[0] if any(w in k for w in('Entry','Invoice','Journal','Move','Balance','Cash'))])
r=[x for x in b if nm(x['Account'])[:6]=='210900']
key=next(k for k in ('Journal Entry','Entry','Invoice') if k in b[0])
g=collections.defaultdict(lambda:[0,0,set()])
for x in r: e=g[nm(x[key])]; e[0]+=f(x['Debit']); e[1]+=f(x['Credit']); e[2].add(x['Label'])
both={k:v for k,v in g.items() if v[0] and v[1]}
print('same entry both sides',len(both),round(sum(min(v[0],v[1]) for v in both.values()),2)); 
for k,v in list(both.items())[:4]: print(k,v)
neg=[x for x in b if f(x['Debit'])<0 or f(x['Credit'])<0]; print('neg',len(neg))
print('---')
for m in ('Matching #','Full Reconcile','Reconciled'):
    if m in b[0]:
        q=[x for x in b if x[m] not in('','0',None,False)]; print(m,len(q),round(sum(f(x['Debit']) for x in q),2),round(sum(f(x['Credit']) for x in q),2))
        z=[x for x in b if x[m] in('','0',None,False)]; print('  without',round(sum(f(x['Debit']) for x in z),2),round(sum(f(x['Credit']) for x in z),2))
q=[x for x in b if x.get('Matching #')]
for x in sorted(q,key=lambda x:x['Matching #'])[:26]: print(x['Matching #'],nm(x['Account'])[:6],nm(x['Journal Entry']),x['Label'][:30],x['Debit'],x['Credit'])
