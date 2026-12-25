from fixlib import *
for n,f in (('Storage Categories','Capacity Lines'),('Package Types','Storage Category Capacity')):
    w=Sheet(n,'WMS-B1','wms3'); w.change({f:{'fieldPermission':'110'}},'The table of capacity lines is offered after the first save: a line typed before was saved without its parent')
    print(w.c(f)['fieldPermission'])
