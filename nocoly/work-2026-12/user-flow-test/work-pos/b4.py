import sys; sys.path.insert(0,'.')
from fixlib import *
v=Sheet('POS Configs','POS-B4','pos')
a=json.loads(v.c('Available Pricelists')['advancedSetting']['filters']); A=v.c('Available Pricelists')['controlId']
f=copy.deepcopy(a); r=copy.deepcopy(a[0])
r.update(controlId='rowid',dataType=2,filterType=2,value='',values=[],emptyRule=3,dynamicSource=[{"rcid":"","cid":A,"staticValue":"","isAsync":False,"type":0}])
f.append(r)
v.change({'Default Pricelist':{'advancedSetting':{'filters':json.dumps(f,separators=(',',':'),ensure_ascii=False)}}},'Default Pricelist offers only active lists in ringgit that are among the Available Pricelists of the shop')
