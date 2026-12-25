from fixlib import *
w=Sheet('Invoices')
for r in w.rules():
    f=json.dumps(r['filters'])
    if '6aa9f847e54d2a34fa4dfeee' in f and not r.get('disabled') and r['type']==0 and len(f)<1500: print(r['ruleId'],r['name'],[(i['type'],[w2['controlId'] if isinstance(w2,dict) else w2 for w2 in i['controls']][:6]) for i in r['ruleItems']])
r=[r for r in w.rules() if '6aa9f847e54d2a34fa4dfeee' in json.dumps(r['filters']) and r['type']==0 and any(i['type']==1 for i in r['ruleItems']) and not r.get('disabled')]
print(json.dumps(r[:1],ensure_ascii=False)[:2500])
print({k:v for k,v in w.c('Original Invoice Debited').items() if v and k not in('sourceControl','relationControls','controlId')})
