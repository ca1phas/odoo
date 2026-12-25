import sys,os; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def rows(ws):
    out=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'pageSize':500,'pageIndex':p,'status':1,'searchType':1,'filterControls':[]}); d=(r.get('data') or r); d=d.get('data',d) if isinstance(d,dict) else d
        out+=d
        if len(d)<500: return out
        p+=1
loc={r['rowid']:r.get('6ac322a50e590eb436fe2d77') for r in rows('6ac322810e590eb436fe2d65')}; bad=0; n=0
for r in rows('6ac324096f62fbbb4fe6e66e'):
    l=json.loads(r.get('6ac327670e590eb436fe2fe4') or '[]'); n+=1
    if l and r.get('6b2876ad60452c88e554814e')!=loc.get(l[0]['sid']): bad+=1; print(loc.get(l[0]['sid']),'|',r.get('6b2876ad60452c88e554814e'))
print(n,'stock rules',bad,'with another path')
if len(sys.argv)>1:
    from hap_cli.core import record as R
