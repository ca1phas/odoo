#!/usr/bin/env python3
"""Print the full code of a workflow's code steps (read-only).  code.py <workflow id> [part of the step name]"""
import base64,sys
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); wid=sys.argv[1]; q=sys.argv[2].lower() if len(sys.argv)>2 else ''
st=fn.get_nodes(s,wid)
for r in fn.summarize_flow_nodes(st,wid)['nodes']:
    if r['type_name']!='CODE' or q not in r['name'].lower(): continue
    d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d); c=d.get('code') or ''
    try: c=base64.b64decode(c).decode()
    except Exception: pass
    print('#####',r['name'],r['id']); print(c)
