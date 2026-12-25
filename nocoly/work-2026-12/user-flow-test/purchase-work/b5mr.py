import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn,_wf,_clean
w=open('purchase-work/b5m.id').read()
for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']:
    if r['type'] in (100,) or r.get('detached'): continue
    d=_fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d); print('##',r['id'][-6:],r['name'],r['type'],d.get('triggerId'),d.get('assignFieldIds'),'sel',str(d.get('selectNodeId'))[-6:],[(x['fieldId'][-4:],x['fieldValue']) for x in d.get('fields') or []] if r['type']==6 else '')
    for g in (d.get('operateCondition') or [])+(d.get('conditions') or [])+[x for f in d.get('filters') or [] for x in f['conditions']]: print('   ',[(c['filedValue'],c['conditionId'],[(v.get('controlName'),str(v.get('nodeId'))[-6:]) for v in c['conditionValues']]) for c in g])
    if r['type']==27: print(d.get('sendContent'),[(x.get('entityId','')[-6:],x.get('roleId'),x.get('roleTypeId')) for x in d.get('accounts') or []])
