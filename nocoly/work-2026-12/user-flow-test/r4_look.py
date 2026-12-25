import sys
from fixlib import *
for n in sys.argv[2:]:
    w=Sheet(n,sys.argv[1],'crm')
    print('##',n,len(w.controls if hasattr(w,'controls') else []))
    cs=w.controls if hasattr(w,'controls') else w.meta['template']['controls']
    for c in sorted(cs,key=lambda c:(c.get('sectionId') or '',c.get('row',0),c.get('col',0))):
        print(c['controlId'][-6:],c['type'],c['controlName'][:34],'|',c.get('alias'),c.get('fieldPermission'),(c.get('sectionId') or '')[-4:],c.get('row'),c.get('col'),c.get('size'),(c.get('dataSource') or '')[-24:] if c['type'] in(29,30,34) else '')
