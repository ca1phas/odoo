# compact view of steps: br.py <wf> [step...]; code left out unless step ends with !
from fixlib import *
import sys
i=sys.argv[1]; f=Flow(i,'PURCHASE-B9','purchase'); unlock(i)
def cv(v):
    if not isinstance(v,dict): return str(v)
    if v.get('nodeName') or v.get('nodeId'): return f"<{v.get('nodeName')}.{v.get('controlName') or v.get('controlId')}>"
    x=v.get('value'); return str(x.get('value') if isinstance(x,dict) else x)
def cond(cs): return ' OR '.join('('+' AND '.join(f"{c.get('nodeName') or ''}.{c.get('filedValue')}[{c.get('filedId')}|t{c.get('filedTypeId')}] c{c.get('conditionId')} {','.join(cv(v) for v in c.get('conditionValues') or [])}" for c in g)+')' for g in cs)
def flds(fs): return '; '.join(f"{x.get('fieldName') or x.get('fieldId')}(t{x.get('type')}) = {'CLEAR' if x.get('isClear') else x.get('fieldValue') or '<'+str(x.get('nodeName') or x.get('nodeId'))+'.'+str(x.get('fieldValueName') or x.get('fieldValueId'))+'>'}" for x in fs or [])
names=sys.argv[2:] or list(f.det)
for n in names:
    show=n.endswith('!'); n=n.rstrip('!'); d=f.d(n)
    print('==',d.get('name'),f.id(n),'appId',d.get('appId'),'sel',d.get('selectNodeId'),'act',d.get('actionId'),'exec',d.get('executeType'))
    for g in d.get('filters') or []: print('   F',g.get('spliceType'),cond(g.get('conditions') or []))
    for k in ('operateCondition','conditions'):
        if d.get(k): print('  ',k,cond(d[k]))
    if d.get('fields'): print('   W',flds(d['fields']))
    if d.get('assignFieldIds'): print('   ON',d['assignFieldIds'],d.get('triggerId'))
    if d.get('sendContent'): print('   MSG',d['sendContent'])
    for x in d.get('subProcessVariables') or []: print('   V',x.get('controlName') or x.get('name'),'=',x.get('controlId'))
    if d.get('inputDatas'): print('   IN',' | '.join(f"{x['name']}={x['value']}" for x in d['inputDatas']))
    if show: print(f.code(n))
