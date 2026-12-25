from fixlib import *
for n in ('Manufacturing Orders','Orders'):
    w=Sheet(n,'MRP-B11','purchase')
    for c in w.controls:
        if re.search('Sales Order|Manufacturing|Source|Asked|MTO', c['controlName']): print(n,c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'),c.get('dataSource'),c.get('sourceControlId'),c.get('alias'))
