from fixlib import *
for n,f in (('Storage Categories','Capacity Lines'),('Package Types','Storage Category Capacity')):
    w=Sheet(n,'WMS-B1','wms3'); k=w.c(f)
    print(n,[(c['controlName'],c['type'],c['row'],c['fieldPermission'],c.get('sectionId')) for c in sorted(w.controls,key=lambda c:c['row']) if abs(c['row']-k['row'])<=2])
