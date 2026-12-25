# print the field writes of one named step of a workflow: node.py <wf> <part of step name>
import sys,json,re
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp')
from cfg import names,opts
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); w=sys.argv[1]; q=sys.argv[2].lower()
st=fn.get_nodes(s,w)
def rd(t): return re.sub(r'\b[0-9a-f]{24}\b|\b[0-9a-f]{8}-[0-9a-f-]{27}\b',lambda m:names.get(m.group()) or opts.get(m.group()) or m.group(),str(t))
for r in fn.summarize_flow_nodes(st,w)['nodes']:
    if r.get('detached') or q not in r['name'].lower(): continue
    d=fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d)
    print('##',r['name'],r['type_name'],r.get('action'))
    for f in d.get('fields') or []:
        v='CLEAR' if f.get('isClear') else rd(f['fieldValue']) if f.get('fieldValue') else (f"{f.get('nodeName')}.{f.get('fieldValueName')}" if f.get('nodeName') else '-')
        print('   ',names.get(f['fieldId'],f['fieldId']),'<=',v)
    for f in d.get('filters') or []:
        for g in f.get('conditions') or []: print('    FILTER',' AND '.join(f"{c.get('filedValue')} [{c.get('conditionId')}] "+rd(json.dumps([x.get('controlName') and (x.get('nodeName','')+'.'+x.get('controlName')) or x.get('value') for x in c.get('conditionValues') or []],ensure_ascii=False)) for c in g))
    if r['type_name']=='BRANCH_ITEM':
        for g in d.get('conditions') or []: print('    WHEN',' AND '.join(f"{c.get('nodeName')}.{c.get('filedValue')} [{c.get('conditionId')}] "+rd(json.dumps([x.get('controlName') and (x.get('nodeName','')+'.'+x.get('controlName')) or x.get('value') for x in c.get('conditionValues') or []],ensure_ascii=False)) for c in g))
