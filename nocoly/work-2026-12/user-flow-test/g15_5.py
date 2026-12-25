from fixlib import *
from fixlib import _fn,_clean
def conds(p,n):
    d=_fn.get_node_detail(s,p,n,9); d=_clean(d.get('data',d))
    for b in d['filters']:
        for a in b['conditions']:
            for c in a: print('  ',c['filedValue'],c['filedTypeId'],c['conditionId'],c['sourceType'],[(v['nodeId'],v['controlId'],v['controlName'],v['type'],(v['value'] or {}).get('value') if isinstance(v['value'],dict) else v['value']) for v in c['conditionValues']])
print('existing'); conds('6aed2d6aba9d708102891429','6aed2d70ba9d708102891611')
S='6b2e308de4b29d3f7deeb984'
for n in('6b2e3091becccd95cfc8e136','6b2e3092ffa867db917d9318'):
    d=_fn.get_node_detail(s,S,n,9); d=_clean(d.get('data',d)); c=d['filters'][0]['conditions'][0][0]
    if c['conditionId']!='33':
        c['conditionId']='33'; c['sourceType']=0; _fn.save_node(s,S,n,9,{k:v for k,v in d.items() if k!='name'},name=d.get('name'))
    print(d.get('name')); conds(S,n)
