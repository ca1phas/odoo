from fixlib import *
i=ws_id('Storage Capacity Lines')
for n in ['Storage Categories','Package Types','Products','Product Variants']:
    w=Sheet(n,'WMS-B1','wms3')
    for c in w.controls:
        if c.get('dataSource')==i or c['controlName'] in('Capacity Lines',): print(n,c['controlId'],c['controlName'],c['type'],c['fieldPermission'],c.get('enumDefault'),c.get('sourceControlId'),{k:v for k,v in c['advancedSetting'].items() if k in('allowlink','allowadd','allowcancel','showtype')})
    for r in w.rules():
        if any(c.get('dataSource')==i and c['controlId'] in json.dumps(r) for c in w.controls): print('  rule',r['name'],r['type'],r['disabled'])
w=Sheet('Storage Capacity Lines'); v=w.info(); v=v.get('data',v); print([(x.get('type'),x.get('state'),x.get('viewIds')) for x in v.get('switches',[])][:50]); print(w.c('Storage Category').get('required'))
for r in w.rules():
    if 'required' in r['name'] or 'choose one' in r['name']: print(r['name'],json.dumps(r)[:1500])
