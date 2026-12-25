from rep import *
d,inv=get('MyInvois Documents','Invoices'); print([k for k in d[0] if any(w in k for w in('State','Invoice','Number','Name','Status','Type','Sent','No'))]); print([k for k in inv[0] if 'MyInvois' in k or 'e-Inv' in k])
sk=next(k for k in ('MyInvois State','State','Status') if k in d[0]); print(sk,collections.Counter(x[sk] for x in d)); 
I={x['_id']:x for x in inv}; g=collections.defaultdict(list)
ik=[k for k in d[0] if isinstance(d[0][k],list) or 'nvoice' in k]
rel=next(k for k in ('Invoices','Invoice','Its invoices') if k in d[0]); print('rel',rel)
for x in d:
    for y in (x[rel] if isinstance(x[rel],list) else []): g[y['id']].append(x)
bad=[]
for i,l in g.items():
    if i not in I: continue
    l.sort(key=lambda x:x['_ctime']); 
    if I[i]['MyInvois State']!=l[-1][sk]: bad.append((I[i]['Number'],I[i]['MyInvois State'],[x[sk] for x in l]))
print('invoices with e-invoice',len(g),'differ',bad[:12]); print('state without doc',[(x['Number'],x['MyInvois State']) for x in inv if x['MyInvois State'] and x['_id'] not in g][:8])
v=[x for x in inv if x['MyInvois State']=='Valid']; print('valid inv',len(v),collections.Counter(x['Status'] for x in v),[(x['Number'],x['Type'],x['_id']) for x in v if x['Status']=='Posted'][:4])
