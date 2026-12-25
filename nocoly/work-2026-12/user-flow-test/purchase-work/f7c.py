import sys; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/odoo/nocoly/build')
from fixlib import *
W='6b1fa8ada62994a5e39a2c66'; F='6b2e0cd9bb0a1fd6d9c6cf93'
def rows(view):
    out=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'viewId':view,'pageIndex':p,'pageSize':200,'searchType':1,'status':1})
        r=r.get('data',r); d=r['data'] if isinstance(r,dict) else r; out+=d
        if len(d)<200: return out
        p+=1
al=rows(W); vw=rows('6b2a053cee32e0febcefb20b')
n=lambda r,c: float(r.get(c) or 0)
emp=[r['rowid'] for r in al if r.get(F) in ('',None)]
print('all',len(al),'helper empty',len(emp),'wrong',sum(1 for r in al if abs(n(r,F)-(n(r,'6b1fa8ae6833155b66a6261e')-n(r,'6b1fa8ae6833155b66a62626')))>1e-6))
want={r['rowid'] for r in al if '0a9b5b45' in str(r.get('6b1fda2ca62994a5e39a35a6')) and '47ed5696' in str(r.get('6b1fa8ae6833155b66a6261b')) and (n(r,'6b1fa8ae6833155b66a62627')!=0 or n(r,'6b1fa8ae6833155b66a6261e')>n(r,'6b1fa8ae6833155b66a62626'))}
got={r['rowid'] for r in vw}; print('view',len(got),'want',len(want),'diff',len(got^want), 'of them to bill 0:',sum(1 for r in vw if n(r,'6b1fa8ae6833155b66a62627')==0))
