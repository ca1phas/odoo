import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Order Lines','SALES-G2','sales')
for n in ['Line Invoice Status','Quantity Delivered','Quantity Invoiced','Quantity','Route','Optional Line','Invoicing Policy']:
    try:
        c=w.c(n); print(n,c['controlId'],c['type'],c.get('fieldPermission'),c.get('dataSource','')[:900],c.get('sectionId'),c['row'],c['col'],c['size'],{k:v for k,v in c['advancedSetting'].items() if k in('defaultfunc','defsource','filters','nullzero')})
    except Exception as e: print(n,'ERR',e)
for c in sorted(w.controls,key=lambda c:(c['row'],c['col'])): print(c['row'],c['col'],c['controlName'],c['type'],c['fieldPermission'],c['controlId'][-6:],end=' | ')
