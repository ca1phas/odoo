#!/usr/bin/env python3
"""node.py <wf> <part of node name> : list the fields a step writes, compact (read-only)"""
import sys,json,os,re
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/ws/'
names={}
for f in os.listdir(R):
    for c in json.load(open(R+f))['info']['template']['controls']: names[c['controlId']]=c['controlName']
rd=lambda t: re.sub(r'\b[0-9a-f]{24}\b',lambda m:names.get(m.group(),m.group()[-6:]),str(t))
s=Session.load('nocoly'); wid,want=sys.argv[1],sys.argv[2].lower()
for r in fn.summarize_flow_nodes(fn.get_nodes(s,wid),wid)['nodes']:
    if r.get('detached') or want not in r['name'].lower(): continue
    d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
    print('==',r['name'],r['id'],d.get('appName') or '')
    for f in d.get('fields') or []:
        v=f.get('fieldValue') or ''; src=(f.get('nodeName') or '')+' › '+(f.get('fieldValueName') or '') if f.get('fieldValueId') else ''
        if v or src or f.get('isClear'): print('  ',names.get(f['fieldId'],f['fieldId']),'=',rd(v)[:120],src,'(cleared)' if f.get('isClear') else '')
    for g in d.get('filters') or []:
        for grp in g.get('conditions') or []:
            print('   when',' OR '.join('[' + ' AND '.join(f"{c.get('filedValue')} cond{c.get('conditionId')} {[ (x.get('value') or {}).get('value') if isinstance(x.get('value'),dict) else (x.get('value') or (x.get('nodeName','')+'›'+str(x.get('controlName')))) for x in c.get('conditionValues') or []]}" for c in (y if isinstance(y,list) else [y])) + ']' for y in grp) if grp and isinstance(grp[0],list) else ' AND '.join(f"{c.get('filedValue')} cond{c.get('conditionId')} {[ (x.get('value') or {}).get('value') if isinstance(x.get('value'),dict) else (x.get('value') or (x.get('nodeName','')+'›'+str(x.get('controlName')))) for x in c.get('conditionValues') or []]}" for c in grp))
