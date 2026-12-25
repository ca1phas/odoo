#!/usr/bin/env python3
"""read-only: print one workflow node's code or messages. hr_node.py <wf> <node name part> [max]"""
import sys,json,base64
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
wf,part=sys.argv[1],sys.argv[2]; mx=int(sys.argv[3]) if len(sys.argv)>3 else 12000
st=fn.get_nodes(s,wf); rows=fn.summarize_flow_nodes(st,wf)['nodes']
for r in rows:
    if part.lower() in r['name'].lower():
        d=fn.get_node_detail(s,wf,r['id'],r['type']); d=d.get('data',d) if isinstance(d,dict) else d
        code=d.get('code')
        if code:
            try: code=base64.b64decode(code).decode()
            except Exception: pass
            print('##',r['name'],r['id']); print(code[:mx]); 
        else: print('##',r['name'],r['id'],r['type_name']); print(json.dumps(d,ensure_ascii=False)[:mx])
        print()
