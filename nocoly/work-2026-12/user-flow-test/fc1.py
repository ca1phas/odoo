from fixlib import *
import sys
w=Sheet('Leads','CRM-G11','crm')
v=w.view('Forecast'); print(json.dumps(v,ensure_ascii=False)[:3500])
for n in ['Month','Expected Closing','Probability','Expected Revenue','Recurring Revenue','Recurring Revenue Monthly','Prorated Revenue']:
    try:
        c=w.c(n); print('##',n,json.dumps({k:c.get(k) for k in ['controlId','type','row','col','size','sectionId','alias','fieldPermission','dataSource','desc','unit','dot','advancedSetting','options']},ensure_ascii=False)[:1500])
    except BaseException as e: print('##',n,'none',str(e)[:80])
