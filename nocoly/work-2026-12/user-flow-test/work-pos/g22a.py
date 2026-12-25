from fixlib import *
S=Sheet('Sessions'); print(json.dumps([(o['key'],o['value']) for o in S.c('Status')['options']]))
import collections
for n in ('Invoices','Orders','Timesheets','Expenses','Leads','Journal Items'):
    try: vs=Sheet(n).views()
    except Exception as e: continue
    for v in vs:
        a=v.get('advancedSetting') or {}; j=json.dumps(v,ensure_ascii=False)
        if a.get('groupsetting') or a.get('groupView') and len(a['groupView'])>4: print(n,v['name'],'GROUP',{k:x for k,x in a.items() if 'group' in k},v.get('viewControl'),str(v.get('editAdKeys')))
        if 'user-self' in j: print(n,v['name'],'SELF',json.dumps(v['filters'],ensure_ascii=False)[:500])
        if v.get('viewType')==0 and a.get('customdisplay')=='1' and n=='Expenses': print(n,v['name'],json.dumps(v['filters'],ensure_ascii=False)[:400],len(v['showControls']),len(v['displayControls'] or []),a.get('sysids'),v.get('moreSort'),list(a)[:20])
