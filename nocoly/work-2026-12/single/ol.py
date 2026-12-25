import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
F={'ab37535f8':'','disc':'6ab0ca1be43d174ab3753658','price':'6ab0ca1be43d174ab3753657','comp':'6abd25325e337edf2bf1596f','token':'6abd25325e337edf2bf15970','priced':'6abd25325e337edf2bf15971','rule':'6abd25325e337edf2bf15972','key':'6abd2a8e5e337edf2bf159b2'}
for o in sys.argv[1:]:
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':'6ab0c740e43d174ab37535b2','viewId':'6ab0c740e43d174ab37535b2','pageIndex':1,'pageSize':50,'status':1,'filterControls':[{'controlId':'6ab0c740e43d174ab37535b1','dataType':29,'spliceType':1,'filterType':24,'values':[o]}]})
    r=r.get('data',r)
    for x in (r.get('data') if isinstance(r,dict) else r): print(o[:8],x['rowid'][:8],{k:x.get(v) for k,v in F.items() if v}, x.get('_createdAt') or x.get('ctime'))
