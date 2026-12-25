from fixlib import *
al=ws_id('Analytic Accounts'); ids=dict(D='6b200965050e3b2a11d0d2e4',C='6b200965050e3b2a11d0d2e5',cn='6b2de8c6ee32e0febcf4ec1f',rf='6b2de8c6ee32e0febcf4ec20',R='6b2de8c760452c88e55a2099',K='6b2de8c760452c88e55a209a',M='6b200965050e3b2a11d0d2e6')
rows=s.api_call('Worksheet','GetFilterRows',{'worksheetId':al,'viewId':al,'appId':APP,'pageSize':200,'pageIndex':1})['data']
F=lambda x:float(x or 0); emp=0
for r in rows:
    v={k:r.get(i) for k,i in ids.items()}
    if v['R'] in (None,''): emp+=1
    if F(v['cn']) or F(v['rf']) or abs(F(v['R'])-F(v['K'])-F(v['M']))>.005: print(r['rowid'][:8],v)
print(len(rows),'accounts; without the new figure:',emp)
