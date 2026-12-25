from fixlib import *
w=Sheet('Leads','CRM-B15','crm')
c=w.c('Month'); print({k:v for k,v in c.items() if v not in ('',None,[],{},0,False)})
c=w.c('Expected Closing'); print({k:c.get(k) for k in('controlId','type','fieldPermission','required','row','col','size','sectionId','default','advancedSetting')})
v=w.view('Forecast'); print(json.dumps({k:x for k,x in v.items() if x not in ('',None,[],{},0,False)},ensure_ascii=False)[:5000])
for b in ('Quotation','New Quotation'):
  try:
    x=w.button(b); print(b,json.dumps({k:y for k,y in x.items() if y not in ('',None,[],{},0,False)},ensure_ascii=False)[:1300])
  except Exception as e: print(b,repr(e)[:300])
