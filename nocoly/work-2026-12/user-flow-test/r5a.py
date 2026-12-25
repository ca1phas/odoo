from fixlib import *
w=Sheet('Leads','CRM-G11','crm')
for n in ('Closing Month','Prorated Revenue','Month','Expected Closing','Probability','Expected Revenue'):
    c=w.c(n); print(n,c['controlId'],c['type'],c['alias'],c['fieldPermission'],c.get('row'),c.get('col'),c.get('size'),c.get('sectionId'),repr(c.get('desc')),repr(c.get('hint')),c.get('dataSource'),c.get('unit'),c.get('dot'),json.dumps(c.get('advancedSetting'))[:200])
v=w.view('Forecast'); print(json.dumps({k:v[k] for k in v if v[k] not in ('',None,[],{})},ensure_ascii=False)[:2500])
