"""short view of a step: pf.py <wf id> step|step|..."""
import sys,json
from fixlib import *
def short(d):
    o=[]
    def cv(v):
        x=v.get('value'); return f"{v.get('nodeName') or ''}.{v.get('controlName') or ''}" if v.get('nodeId') else (x.get('value') if isinstance(x,dict) else x)
    for g in d.get('filters') or ([{'conditions':d['conditions']}] if d.get('conditions') else []) :
        o.append(' OR '.join(' AND '.join(f"{c['filedValue']}[{c['filedTypeId']}] {c['conditionId']} {[cv(v) for v in c.get('conditionValues') or []]}" for c in a) for a in g['conditions']))
    for a in d.get('operateCondition') or []: o.append('PATH '+' AND '.join(f"{c.get('nodeName')}.{c['filedValue']}[{c['filedTypeId']}] {c['conditionId']} {[cv(v) for v in c.get('conditionValues') or []]}" for c in a))
    fl=[f"{x.get('fieldName') or x.get('fieldId')}={x.get('fieldValue')!r}{'<-'+str(x.get('nodeName'))+'.'+str(x.get('fieldValueName')) if x.get('nodeId') else ''}{' CLEAR' if x.get('isClear') else ''}" for x in d.get('fields') or []]
    return {k:d.get(k) for k in('appId','actionId','selectNodeId','executeType','subProcessName','execute','resultTypeId') if d.get(k)},o,fl
if __name__=='__main__':
    f=Flow.__new__(Flow); f.wid=sys.argv[1]; f._read()
    for n in sys.argv[2].split('|'):
        i=f.id(n); print('##',f.nodes[i]['name'],i); a,b,c=short(f.det[i]); print('  ',a); [print('   IF',x) for x in b]; [print('   SET',x) for x in c]
        if f.nodes[i]['type']==CODE: print('   IN',[(x['name'],x.get('nodeName'),x.get('controlName')) for x in f.det[i].get('inputDatas') or []]); print(f.code(i))
