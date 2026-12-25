from fixlib import *
w=Sheet('Contacts','MASTER-B6',lane='master')
for v in w.views():
  a=v.get('advancedSetting'); print(v['viewId'],v['name'],v['viewType'],json.dumps(a,ensure_ascii=False)[:900], v.get('displayControls'), v.get('showControls'))
ctr=w.ctrls if hasattr(w,'ctrls') else w.controls
for n in ['Vendor Payment Terms','Customer Payment Terms','Salesperson','Buyer','Pricelist','Fiscal Position','Supplier Currency','Vendor Payment Method','Customer Payment Method','Vendor Incoterm','Delivery Method','Sales Order Count','Purchase Order Count','Address Type','Active','Receipt Reminder']:
  c=w.c(n); print(n,c['controlId'],c['type'],c.get('sectionId'),(c.get('advancedSetting')or{}).get('defsource'),c.get('dataSource')[:100], c.get('enumDefault2'))
