#!/usr/bin/env python3
"""Read-only: what an action step writes, in words.  writes.py <workflow id> <step word>"""
import sys,json,re
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
_a=sys.argv; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/work-sales/cfg.py').read().split("if __name")[0])
s=Session.load('nocoly'); w,q=_a[1],_a[2].lower()
st=fn.get_nodes(s,w); rows=fn.summarize_flow_nodes(st,w)['nodes']; NN={r['id']:r['name'] for r in rows}
def words(t): return re.sub(r'\b[0-9a-f]{24}\b',lambda m:NAMES.get(m.group()) or NN.get(m.group()) or m.group(),t)
for r in rows:
    if q in r['name'].lower():
        d=fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d)
        print('###',r['name'],'→',WSN.get(d.get('appId'),d.get('appId')))
        for f in d.get('fields') or []:
            if f.get('notEmptyActionField') and not f.get('fieldValueId') and not f.get('fieldValue'): continue
            val=f.get('fieldValue') or ''
            src=(f.get('nodeName') or '')+('.'+str(f.get('fieldValueName')) if f.get('fieldValueName') else '')
            print('   ',NAMES.get(f['fieldId'],f['fieldId']),'=',OPTS.get(val,words(str(val)))[:140] if val else ('EMPTIED' if f.get('isClear') else src))
        if d.get('sendContent'): print('   text:',words(d['sendContent'])[:500],'| to',[ (a.get('roleName'),a.get('entityName')) for a in d.get('accounts') or []])
