from fixlib import *
P=ws_id('Projects'); A=ws_id('Analytic Accounts')
al=lambda w:s.api_call('Worksheet','GetFilterRows',{'worksheetId':w,'viewId':w,'appId':APP,'pageSize':300,'pageIndex':1})['data']
acc={r['rowid']:r for r in al(A)}; n=bad=0
for r in al(P):
    a=r.get('6b201ca7050e3b2a11d0d7b3') or '[]'; a=json.loads(a) if a.startswith('[') else []
    if not a: continue
    q=acc.get(a[0]['sid']); 
    if not q: continue
    n+=1; F=lambda x:round(float(x or 0),2)
    v=[F(r.get('6b2b7b60ee32e0febcf2403'+c)) for c in 'def']; w=[F(q.get('6b2de8c760452c88e55a2099')),F(q.get('6b2de8c760452c88e55a209a')),F(q.get('6b200965050e3b2a11d0d2e6'))]
    if v!=w: bad+=1; print(r['rowid'][:8],v,w)
print(n,'projects with an account, different:',bad)
