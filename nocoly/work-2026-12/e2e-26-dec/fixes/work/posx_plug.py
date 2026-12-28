"""the versions of the plug-in Operation Deck (only reads)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
r=s.api_call('Plugin','GetCommitHistory',{'id':'6b2dfcac234ba14d93baa0b3','pageIndex':1,'pageSize':20,'source':0}); r=r.get('data',r); L=r if isinstance(r,list) else next((v for v in r.values() if isinstance(v,list)),[])
for x in L[:5]: say({k:(v if not isinstance(v,dict) else v.get('fullname')) for k,v in x.items() if k in ('id','commitId','message','commitTime','createTime','author','committer','commiter')})
if not L: say(json.dumps(r,ensure_ascii=False)[:400])
