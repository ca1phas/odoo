import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Journals','POS-B1','pos')
print('ver',w.version)
for n in ('Loss Account','Profit Account'):
    c=w.c(n); print(n,c['controlId'],c['type'],c['dataSource'],json.dumps(c['advancedSetting'],ensure_ascii=False)[:1500])
v=Sheet('POS Configs','POS-B4','pos')
for n in ('Default Pricelist','Available Pricelists'):
    c=v.c(n); print(n,c['controlId'],c['type'],c['dataSource'],c.get('enumDefault'),json.dumps(c['advancedSetting'],ensure_ascii=False)[:1500])
p=Sheet('POS System','POS-B20','pos')
print([(x.get("name"),x.get("viewId"),x.get("viewType"),x.get("pluginId"),x.get("pluginName")) for x in p.views()])
