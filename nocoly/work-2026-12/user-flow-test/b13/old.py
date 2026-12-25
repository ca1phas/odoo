import sys; sys.path.insert(0,'.')
from fixlib import *
import fixlib
S=fixlib.s
def rows(n):
    out=[];p=1
    while True:
        r=S.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id(n),'viewId':ws_id(n),'pageSize':200,'pageIndex':p,'notGetTotal':False}); d=r.get('data',r); x=d if isinstance(d,list) else d.get('data',[]); out+=x
        if len(x)<200: return out
        p+=1
def rel(v):
    try: return [(x['sid'],x.get('name')) for x in json.loads(v or '[]')]
    except Exception: return []
A=Sheet('Analytic Lines'); L=Sheet('Invoice Lines'); T=Sheet('Taxes')
ac=lambda n:A.c(n)['controlId']
lines={x['rowid']:x for x in rows('Invoice Lines')}; taxes={x['rowid']:x for x in rows('Taxes')}
tk=T.c('Tax Account')['controlId']; ta=T.c('Amount')['controlId']; lt=L.c('Taxes')['controlId']
docs={}; n=0
for x in rows('Analytic Lines'):
    l=rel(x.get(ac('Invoice Line')))
    if not l: continue
    n+=1
    if x['ctime']>='2026-12-25 14:21': continue
    ln=lines.get(l[0][0])
    if not ln: continue
    if any(float(taxes[t[0]].get(ta) or 0) and not rel(taxes[t[0]].get(tk)) for t in rel(ln.get(lt)) if t[0] in taxes):
        docs.setdefault((rel(x.get(ac('Invoice'))) or [('','?')])[0][1],[]).append(x.get(ac('Amount')))
print(n,'analytic lines from documents;',docs)
