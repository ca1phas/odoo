from hap_cli.core.session import Session
s=Session.load('nocoly')
d=s.api_call('Worksheet','GetControlRules',{'worksheetId':'6b200b77050e3b2a11d0d347','type':1})
d=d if isinstance(d,list) else d.get('data',d)
for r in d:
  its=[(i['type'],[c['controlId'][-4:] for c in i['controls']],(i.get('message') or '')[:90]) for i in r['ruleItems']]
  print(r['name'],'| off' if r.get('disabled') else '| on', its, {k:v for k,v in r.items() if 'ime' in k})
