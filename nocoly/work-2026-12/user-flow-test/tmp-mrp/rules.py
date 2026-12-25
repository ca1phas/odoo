import json,sys
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp')
from cfg import fl,names,opts,R
T={1:'SHOW',2:'HIDE',3:'EDITABLE',4:'READONLY',5:'REQUIRE',6:'ERROR',7:'LOCKREC',8:'?8'}
for ws in sys.argv[1:]:
    d=json.load(open(f'{R}/snap/ws/{ws}.json')); info=d['info']
    print('=====',info['name'],ws)
    for r in info['rules'] or []:
        print('RULE',r.get('name'),'| type',r.get('type'),'| off' if r.get('disabled') else '| on','| check',r.get('checkType'),'| when',fl(r.get('filters')),'|',[(T.get(i.get('type'),i.get('type')),[names.get(c.get('controlId'),c.get('controlId')) for c in i.get('controls') or []],i.get('message')) for i in r.get('ruleItems') or []])
