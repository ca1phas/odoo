from fixlib import *
x=Sheet('Invoices'); print(x.id,len(x.controls))
import re
for k in x.controls:
    if re.search(r'team|untaxed|payment stat|^status|type|date|posted|signed|currency|journal entr',k['controlName'],re.I): print(k['controlId'],k['type'],k['controlName'],k.get('alias'),k.get('fieldPermission'),(k.get('dataSource') or '')[:60],(k.get('sourceControlId') or ''),[o['value'] for o in k.get('options',[])][:9])
# rollups in the app with relative dates; relations to Sales Teams
menu=__import__('fixlib')._menu
for n in menu:
    try: w=Sheet(n)
    except Exception as e: continue
    for k in w.controls:
        if k['type']==29 and k.get('dataSource')=='6aad0f727d58b0f4493141c4': print('REL',n,k['controlName'],k['controlId'],k.get('sourceControlId'),k.get('fieldPermission'))
        if k['type']==37 and re.search(r'dateRange\\?":\s*[1-9]',(k.get('advancedSetting') or {}).get('filters') or ''): print('ROLL',n,k['controlName'],k['controlId'],re.findall(r'dateRange\\?":\s*\d+',k['advancedSetting']['filters']))
        if k['type']==45: print('EMB',n,k['controlName'],k['controlId'],str(k.get('enumDefault')),str(k.get('dataSource'))[:80])
