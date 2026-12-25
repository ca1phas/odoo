from fixlib import *
w=Sheet('Products','MASTER-B9','sales')
for n in ('Product Type','Track Inventory','Tracking'):
    c=w.c(n); print(n,c['controlId'],'req',c.get('required'),'default',c.get('default'),{k:v for k,v in c['advancedSetting'].items() if 'def' in k},[(o['key'][:8],o['value']) for o in c.get('options') or []])
f=Flow('6b10d82737de72479dca59bd','MASTER-B9','sales')
try:
    d=f.d('Track Inventory or Product Type changed'); print({k:v for k,v in d.items() if k in('triggerId','assignFieldIds','operateCondition','conditions','appType')})
finally: f.drop()
