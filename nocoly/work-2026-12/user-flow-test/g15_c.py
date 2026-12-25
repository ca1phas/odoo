from fixlib import *
exec(open('r5_new.py').read().split('def finish')[0].split("LANE='service'")[1])
LANE='crm'
f=mk(open('g15b.id').read().strip(),'CRM-G15'); f.show()
for i,r in f.nodes.items():
    d=f.det[i]; cs=[c for b in (d.get('filters') or []) for a in b['conditions'] for c in a]+[c for a in (d.get('operateCondition') or d.get('conditions') or []) for c in (a if isinstance(a,list) else [])]
    if cs: print(r['name'],[(c['filedValue'],c['filedTypeId'],c['conditionId'],[(v.get('controlName')) for v in c['conditionValues'] or []]) for c in cs])
    if r['type']==6: print(r['name'],[(x['fieldId'],x.get('nodeId'),x.get('fieldValueId'),x.get('nodeTypeId')) for x in d['fields']])
