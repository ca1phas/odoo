from fixlib import *
for n in ['Purchase Orders','Purchase Order Lines','Contacts']:
    w=Sheet(n,'PURCHASE-B4','purchase')
    print('==',n,w.id,len(w.controls))
    for c in sorted(w.controls,key=lambda c:((c.get('sectionId') or ''),c['row'],c['col'])):
        if n!='Contacts' or c['type'] in (52,30,31,37,29,34,6): print(c['controlId'][-8:],c['type'],c['controlName'][:44],f"r{c['row']}c{c['col']}s{c['size']}",c.get('fieldPermission'),(c.get('sectionId') or '')[-6:],(c.get('dataSource') or '')[-26:])
    print('VIEWS',[(v['name'],v['viewId'],v['viewType']) for v in w.views()])
    print('BTN',[b['name'] for b in w.buttons()])
