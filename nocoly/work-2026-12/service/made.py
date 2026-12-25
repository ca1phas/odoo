import sys,json,os
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
U='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/ws'
names={}
for f in os.listdir(U):
    for c in json.load(open(f'{U}/{f}'))['info']['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: names[o['key']]=o['value']
import re
def rd(t): return re.sub(r'\b[0-9a-f]{8}-[0-9a-f-]{27}\b|\b[0-9a-f]{24}\b',lambda m:names.get(m.group(),m.group()[-4:]),str(t))
wid,node=sys.argv[1],sys.argv[2]
st=fn.get_nodes(s,wid)
for r in fn.summarize_flow_nodes(st,wid)['nodes']:
    if r['name']==node:
        d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
        for f in d.get('fields') or []:
            if f.get('notEmptyActionField') : continue
            v=f.get('fieldValue'); src=f.get('nodeName')
            if v or f.get('fieldValueId') or f.get('nodeId') or src: print('  ',names.get(f['fieldId'],f['fieldId']),'=',rd(v) if v else '', '<-',(src or '')+' › '+str(f.get('fieldValueName') or '') if src else '')
