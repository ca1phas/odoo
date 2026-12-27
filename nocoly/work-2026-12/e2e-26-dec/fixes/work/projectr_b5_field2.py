"""E2E-PRJ-B5: what the lines of an order that made no project of their own have still to invoice, in the order's currency and in ringgit (both hidden)"""
from projectr_lib import *
w=Sheet('Orders','E2E-PRJ-B5','projectr')
N1,N2='Amount to invoice without own project','Amount to invoice without own project (MYR)'
KEEP=('type','dot','unit','enumDefault','enumDefault2','required','unique','size','fieldPermission','controlPermissions','advancedSetting','attribute','hint','row','col','sectionId','sourceControlId','dataSource')
def like(name,**k): t=copy.deepcopy(w.c(name)); return dict({x:t[x] for x in KEEP if x in t},**k)
names={c['controlName']:c['controlId'] for c in w.controls}
flt=json.dumps([dict(controlId='6b2b40e03c113f177060736a',dataType=29,spliceType=1,filterType=7,dateRange=0,dateRangeType=0,value='',values=[],minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting=None,isGroup=False,groupFilters=None,emptyRule=0)])
if N1 not in names:
    f=like('6b2ad209ee32e0febcf0857d',controlName=N1,alias='x_project__to_invoice_free',desc='What the lines that did not make a project of their own have still to invoice.'); f['advancedSetting']={**f['advancedSetting'],'filters':flt}
    names.update(w.add([f],'new hidden total: what the lines that made no project of their own have still to invoice'))
if N2 not in names:
    f=like('6b2ad7b33c113f17705faa62',controlName=N2,alias='x_project__to_invoice_free_myr',desc='The same in ringgit.'); f['dataSource']=f['dataSource'].replace('6b2ad209ee32e0febcf0857d',names[N1]); assert names[N1] in f['dataSource']
    names.update(w.add([f],'the same in ringgit'))
w.load()
for n in (N1,N2): c=w.c(n); say(c['controlId'],n,c['type'],c['fieldPermission'],c.get('enumDefault'),c['dataSource'],(c['advancedSetting'] or {}).get('filters','')[:200])
