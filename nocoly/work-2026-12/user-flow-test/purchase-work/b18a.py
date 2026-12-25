from fixlib import *
j=lambda x:json.dumps(x,ensure_ascii=False)
L=Sheet('Purchase Order Lines'); C=Sheet('Contacts')
for n in('Quantity On Time','On-Time (%)','Vendor','Vendor Key','Order\'s Confirmation Date','Product Type','Expected Arrival'):
    c=L.c(n); print(n,c['controlId'],c['type'],c.get('strDefault'),(c.get('dataSource') or '')[:600],c.get('sourceControlId'),j(c['advancedSetting'])[:200], c.get('desc'))
print([(o['key'][:8],o['value']) for o in L.c('Product Type').get('options') or []])
for c in sorted(C.controls,key=lambda c:(c['row'],c['col'])):
    if 5<c['row']<8 or 39<c['row']<52 or c['controlName'] in('Purchase Order Count, own','Purchase Order Count, people','Its purchase orders'): print(c['controlId'],c['type'],c['controlName'],c['row'],c['col'],c['size'],c['fieldPermission'],c.get('sectionId'),c.get('dataSource'),c.get('sourceControlId'),c.get('enumDefault'),j(c['advancedSetting'])[:700],'|',c.get('desc'))
