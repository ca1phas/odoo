from fixlib import *
from fixlib import _ws
w=Sheet('POS Configs','POS-B5','pos'); A=w.c('Active')['controlId']; C=w.c('Current Session')['controlId']; N=[c for c in w.controls if c.get('attribute')==1][0]['controlId']
print(w.button('Open Session')['desc'])
def rows(ws,**k):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':1,'pageSize':200,'status':1,'getType':1,**k}); return (r.get('data',r)) if isinstance(r,dict) else r
R=rows(w.id); R=R if isinstance(R,list) else R.get('data')
S=Sheet('Sessions'); st=S.c('State') if any(c['controlName']=='State' for c in S.controls) else S.c('Status'); names={o['key']:o['value'] for o in st['options']}
SR=rows(S.id); SR=SR if isinstance(SR,list) else SR.get('data'); sm={r['rowid']:names.get((json.loads(r.get(st['controlId']) or '[]') or [''])[0]) for r in SR}
for r in R:
    cur=[x['sid'] for x in json.loads(r.get(C) or '[]')] if r.get(C) else []
    print(r[N],'| active',r.get(A),'| cur',[sm.get(x) for x in cur])
from collections import Counter; print(Counter(sm.values()))
