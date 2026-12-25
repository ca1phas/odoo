from fixlib import *
w=Sheet('Sales Teams'); print(json.dumps({k:v for k,v in w.c('Invoicing Target').items() if v},ensure_ascii=False))
for v in w.views(): print(v['name'],v['viewId'],v.get('viewType'),v.get('showControls'),v.get('displayControls'),v.get('controls'), {k:x for k,x in (v.get('advancedSetting') or {}).items() if 'show' in k or 'column' in k.lower()})
i=Sheet('Invoices'); print(json.dumps({k:v for k,v in i.c('Salesperson').items() if v},ensure_ascii=False)[:700])
for n in ['Status','Type','Payment Status']: print(n,[(o['key'],o['value']) for o in i.c(n)['options']])
