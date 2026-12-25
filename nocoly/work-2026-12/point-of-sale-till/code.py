import sys, base64, json
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
wid,name=sys.argv[1],sys.argv[2]
st=fn.get_nodes(s,wid); rows=fn.summarize_flow_nodes(st,wid)['nodes']
for r in rows:
    if r['name']==name:
        d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
        c=d.get('code') or ''
        try: c=base64.b64decode(c).decode()
        except Exception: pass
        print(c); break
