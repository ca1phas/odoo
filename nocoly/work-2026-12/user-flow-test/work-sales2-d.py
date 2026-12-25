import json,sys,glob
import re
fs=[x for x in sorted(glob.glob(f'fixes/backup/{sys.argv[1]}.*.json')) if re.search(r'\.\d{8}\.json$',x)]
b=json.load(open(fs[-1])); d=b['details']
def fl(x):
    out=[]
    for f in x.get('fields') or []:
        v=f.get('fieldValue') or (f.get('nodeId') and f"<{f['nodeId'][-6:]}:{f.get('fieldValueId')}>") or ('CLEAR' if f.get('isClear') else '')
        if v: out.append(f"   {f['fieldId']} t{f['type']} {f.get('fieldName') or f.get('alias')} = {v}")
    return '\n'.join(out)
def co(x):
    out=[]
    g=[c for q in (x.get('filters') or []) for c in q['conditions']] or x.get('operateCondition') or x.get('conditions') or []
    for a in g:
        out.append('   AND '+' ; '.join(f"{c['filedValue']}[{c['filedId'][-8:]}] t{c['filedTypeId']} c{c['conditionId']} "+','.join(str(v.get('value') or f"<{(v.get('nodeId') or '')[-6:]}:{v.get('controlId')}>") for v in c.get('conditionValues') or []) for c in a))
    return '\n'.join(out)
for i in sys.argv[2].split(','):
    x=d[i]; print(f"## {x.get('name')} {i} app={x.get('appId')} act={x.get('actionId')} sel={x.get('selectNodeId')} exec={x.get('executeType')} num={x.get('numberFieldValue') or x.get('number')} n={x.get('findCount')}")
    print(co(x)); print(fl(x))
    if x.get('inputDatas'): print('   IN',[(a['name'],a['value']) for a in x['inputDatas']])
    if x.get('code'): print(x['code'])
