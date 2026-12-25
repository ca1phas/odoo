import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn
for wid in sys.argv[1:]:
    raw=_fn.get_nodes(s,wid)
    for r in _fn.summarize_flow_nodes(raw,wid)['nodes']:
        d=_fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
        print('  '*r['depth']+'-',r['name'],r['id'])
        gs=d.get('conditions') or d.get('operateCondition') or [g for f in (d.get('filters') or []) for g in f.get('conditions',[])]
        for g in gs or []:
            print('  '*r['depth']+'    OR '+' & '.join(f"{(c.get('nodeName') or '')[:12]}.{c.get('filedValue')} #{c.get('conditionId')} {[(v.get('controlName') or v.get('value')) for v in c.get('conditionValues') or []]}" for c in g))
