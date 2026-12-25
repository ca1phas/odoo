from fixlib import *
w=Sheet('Activity Plan Launches','CRM-B13','crm')
r=w.rule('A plan needs what it is for'); print(json.dumps(r,ensure_ascii=False)[:3500])
n={c['controlId']:c for c in w.controls}
for c in w.controls: print(c['controlId'][-4:],c['controlName'],c['type'],c['fieldPermission'],c.get('required'),(c.get('dataSource') or '')[-6:], (c.get('advancedSetting') or {}).get('defsource','')[:80])
rr=s.api_call('Worksheet','GetControlRules',{'worksheetId':w.id,'type':1}) 
for x in (rr.get('data',rr) if isinstance(rr,dict) else rr): print(x['name'],x['type'],x.get('checkType'),x['disabled'],[ (i['type'],[n.get(c['controlId'],{}).get('controlName') for c in i['controls']]) for i in x['ruleItems']])
