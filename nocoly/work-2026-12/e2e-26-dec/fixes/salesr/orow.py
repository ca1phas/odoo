import sys,json; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from sign import *
M=json.load(open(f'{UAT}/fixes/salesr/state.json'))
for k in sys.argv[1:]:
    r=row(M[k]); print(k,r.get(N['Number']),'marker',repr(r.get('6b2fa8be3c113f177064964a')),'K',repr(r.get('6b2df3153c113f1770641330')),'ctime',r.get('ctime'),'total',r.get('6ab0c740e43d174ab37535ba'))
    q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':W,'rowId':M[k],'controlId':'6ab0c740e43d174ab37535b0','pageIndex':1,'pageSize':50,'getWorksheet':False}); q=q.get('data',q) if isinstance(q,dict) else q; q=q if isinstance(q,list) else (q.get('data') or [])
    for x in q: print('   ',x.get('ctime'),'qty',x.get('6ab0c864e43d174ab37535fb'),'opt',x.get('6ab0d4bbe43d174ab3753782'),'seen',x.get('6b2e1d354c38d63d3e83e7b2'),'pos',x.get('6ab78d72e43d174ab36dfc31'))
