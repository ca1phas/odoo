import fixlib
from fixlib import *
for wid in ('6afbeb761a2680294a38518f','6b2be921becccd95cfb04bbd'):
    m=fixlib._fn.get_nodes(s,wid); 
    for r in fixlib._fn.summarize_flow_nodes(m,wid)['nodes']:
        d=fixlib._fn.get_node_detail(s,wid,r['id'],r['type']); 
        con=[[(k.get('filedValue'),k.get('conditionId'),[(v.get('value') or v.get('controlName')) for v in k.get('conditionValues') or []]) for k in g] for g in (d.get('conditions') or d.get('operateCondition') or [])+[x for f in d.get('filters') or [] for x in f['conditions']]]
        print(' '*2*r['depth'],r['name'],r['type_name'],r['action'],d.get('executeType'),str(con)[:420],[(f.get('fieldName') or f['fieldId'][-4:],(f.get('fieldValue') or f.get('fieldValueName'))) for f in d.get('fields') or [] if f.get('fieldValue') or f.get('fieldValueName')][:6])
