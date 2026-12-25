import sys,json
from hap_cli.core.session import Session
s=Session.load('nocoly')
d=s.api_call('Worksheet','GetControlRules',{'worksheetId':sys.argv[1],'type':1})
d=d if isinstance(d,list) else d.get('data',d)
for r in d:
  if r['ruleId']==sys.argv[2]:
    print(r['name'],'disabled',r.get('disabled'),{k:v for k,v in r.items() if 'ime' in k})
    for f in r['filters']:
      for g in f.get('groupFilters') or [f]: print(g['controlId'],g['dataType'],g['filterType'],g['values'],g.get('spliceType'))
    print([ (i['type'],[c['controlId'] for c in i['controls']],i['message']) for i in r['ruleItems']])
