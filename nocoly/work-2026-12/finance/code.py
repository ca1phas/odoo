#!/usr/bin/env python3
"""print the full code of code steps of a workflow (read-only)"""
import sys,base64,json,re
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); wid=sys.argv[1]; want=sys.argv[2] if len(sys.argv)>2 else ''
rows=fn.summarize_flow_nodes(fn.get_nodes(s,wid),wid)['nodes']
for r in rows:
    if r.get('detached'): continue
    if 'CODE' not in r['type_name']: continue
    if want and want.lower() not in r['name'].lower(): continue
    d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
    c=d.get('code') or ''
    try: c=base64.b64decode(c).decode()
    except Exception: pass
    print('=====',r['name'],r['id']); print('inputs:',json.dumps([(i.get('name'),i.get('value')) for i in (d.get('inputDatas') or [])],ensure_ascii=False)[:3000]); print(c)
