from fixlib import *
w=Sheet('Order Lines'); print({n:w.c(n)['dataSource'][:700] for n in ['Left to Deliver','Goods line delivered','Goods line','Stock line']})
o=Sheet('Orders'); 
for c in o.controls:
    if any(k in c['controlName'].lower() for k in('deliver','invoice status','goods','lines')): print(c['controlName'],c['controlId'],c['type'],c['fieldPermission'],c['dataSource'][:300], [ (x['value'],x['key'],x.get('isDeleted')) for x in c.get('options') or []][:8])
m=Sheet('Stock Moves') if 'Stock Moves' in __import__('fixlib')._menu else None
print([k for k in __import__('fixlib')._menu])
