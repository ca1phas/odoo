import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
F={'disc':'6ab0ca1be43d174ab3753658','price':'6ab0ca1be43d174ab3753657','comp':'6abd25325e337edf2bf1596f','token':'6abd25325e337edf2bf15970','priced':'6abd25325e337edf2bf15971','rule':'6abd25325e337edf2bf15972','key':'6abd2a8e5e337edf2bf159b2'}
for o in sys.argv[1:]:
    r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':'6ab0c740e43d174ab37535b2','rowId':o,'getType':1,'appId':APP}); r=r.get('data',r)
    x=json.loads(r['rowData']) if isinstance(r.get('rowData'),str) else r
    print(o[:8],{k:x.get(v) for k,v in F.items()})
