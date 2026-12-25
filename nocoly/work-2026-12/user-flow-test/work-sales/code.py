#!/usr/bin/env python3
"""Read-only: write the full code of a workflow's code steps to files. code.py <workflow id> [name part]"""
import sys,base64,re
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); w=sys.argv[1]; q=(sys.argv[2] if len(sys.argv)>2 else '').lower()
st=fn.get_nodes(s,w); rows=fn.summarize_flow_nodes(st,w)['nodes']
for r in rows:
    if r['type_name']=='CODE' and q in r['name'].lower():
        d=fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d); c=d.get('code') or ''
        try: c=base64.b64decode(c).decode()
        except Exception: pass
        p=f"/tmp/claude-0/s/904649822862/scratchpad/uat/work-sales/{w[-6:]}-{re.sub(r'[^A-Za-z0-9]+','_',r['name'])}.js"
        open(p,'w').write(c); print(p,len(c))
