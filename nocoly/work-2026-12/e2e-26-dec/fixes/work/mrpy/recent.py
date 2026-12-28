import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s, APP
from hap_cli.core import workflow as W
since=sys.argv[1]
L=W.get_process_list(s,APP,page_size=5000)['data']
L=[p for g in L for p in (g.get('processList') or [g])]
who={(p.get('ownerAccount') or {}).get('accountId'):(p.get('ownerAccount') or {}).get('fullname') for p in L}
n=0
for p in sorted(L,key=lambda p:str(p.get('lastModifiedDate'))):
    if str(p.get('lastModifiedDate'))<since: continue
    n+=1; print(p.get('lastModifiedDate'),'|',str(who.get(p.get('lastModifiedBy')))[:12],'|',p['name'][:90],'|',p['id'],'|',p.get('publishStatus'))
print(len(L),'workflows,',n,'changed since',since)
