import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
W=ws_id('Invoice Lines')
def rows(ws,v,key):
    out=[]
    for pg in range(1,8):
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':v,'appId':APP,'pageIndex':pg,'pageSize':200,'searchType':1,'status':1}); d=r.get('data',r) if isinstance(r,dict) else r
        if not d: break
        out+=d
        if len(d)<200: break
    return out
L=rows(W,'6b2e1faf4c38d63d3e83eb07',0); I=rows(ws_id('Invoices'),'6b2aba8e4c38d63d3e7f4d3f',0)
ids={x['rowid'] for x in I}
C={x['controlName']:x['controlId'] for x in __import__("fixlib")._ws.get_worksheet_controls(s,W)}
rel=[c for n,c in C.items() if c in str([k for k in L[0]]) and 'sid' in str(L[0].get(c))]; print([n for n,c in C.items() if c in rel])
print(len(L),'lines',len(I),'invoices',rel,[n for n in C][:8])
import re
bad=0
for x in L:
    t=[re.findall(r'"sid":"([0-9a-f-]{36})"',str(x.get(c) or '')) for c in rel]; t=[z for y in t for z in y]
    if t and not any(z in ids for z in t): bad+=1
print('lines of documents outside My Invoices:',bad,'last',str(L[0].get('ctime')) if L else '')
