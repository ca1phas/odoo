import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s, APP
from hap_cli.core import workflow as W
L=W.get_process_list(s,APP,page_size=5000)['data']; L=[p for g in L for p in (g.get('processList') or [g])]
who={(p.get('ownerAccount') or {}).get('accountId'):(p.get('ownerAccount') or {}).get('fullname') for p in L}
for p in L:
    if any(q.lower() in p['name'].lower() for q in sys.argv[1:]): print(p['id'],'|',p['name'][:100],'|','on' if p.get('enabled') else 'OFF','|',p.get('lastModifiedDate'),str(who.get(p.get('lastModifiedBy')))[:10],'| type',p.get('startAppType'))
