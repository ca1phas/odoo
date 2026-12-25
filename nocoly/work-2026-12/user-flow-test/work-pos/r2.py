import sys; sys.path.insert(0,'.')
from fixlib import *
p=Sheet('POS System','POS-B20','pos')
for n in ('Point of Sale','Custom View'):
    v=[x for x in p.views() if x['name']==n][0]
    print({k:(str(x)[:300]) for k,x in v.items() if x not in (None,'',[],{})})
w=Sheet('Chart of Accounts','POS-B1','pos')
print([(o['key'],o['value']) for o in w.c('Type')['options']])
q=Sheet('Pricelists','POS-B4','pos')
print([(c['controlId'],c['type'],c['controlName'],c.get('alias')) for c in q.controls if c['controlId'] in('6b2ad69f60452c88e555bab6','6abfae235e337edf2bf19c49') or c['type'] in (29,30)])
