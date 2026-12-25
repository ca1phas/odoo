import sys, json
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
W={w['id']:w for w in json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/snap/wfindex.json'))}
for wid in sys.argv[1].split(','):
    st=fn.get_nodes(s,wid); rows=fn.summarize_flow_nodes(st,wid)['nodes']
    print('##',W.get(wid,{}).get('name'))
    for r in rows:
        if r['type_name'] in('NOTICE','EMAIL','MESSAGE'):
            d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
            acc=[(a.get('type'),a.get('entityName') or a.get('fullName') or a.get('roleName') or a.get('controlName') or a.get('entityId')) for a in d.get('accounts') or []]
            print('  -',r['name'],r['type_name'],acc,'|',(d.get('sendContent') or d.get('content') or '')[:260].replace('\n',' '))
