#!/usr/bin/env python3
"""Read-only: raw detail of the steps of a workflow whose name has a word.  raw.py <workflow id> <word> [chars]"""
import sys,json
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); w,q=sys.argv[1],sys.argv[2].lower(); n=int(sys.argv[3]) if len(sys.argv)>3 else 3000
st=fn.get_nodes(s,w); rows=fn.summarize_flow_nodes(st,w)['nodes']
for r in rows:
    if q in r['name'].lower():
        d=fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d)
        print('###',r['name'],r['id'],r['type_name'],r.get('action')); print(json.dumps({k:v for k,v in d.items() if k not in('controls','flowNodeAppDtos','appList','addControls','flowNodeList','outputFields','selectNodeObj','filedControls','code','formulaMap') and v not in (None,'',[],{})},ensure_ascii=False)[:n])
