import sys
from fixlib import *
C=Sheet('Contacts','PURCHASE-B18','purchase'); co=json.load(open('purchase-work/b18.co.json')); ids=[v for k,v in co.items() if 'Service' in k]
f=json.loads(C.c(ids[0])['advancedSetting']['filters'] or '[]') or json.load(open('purchase-work/b18.flt.json'))
if len(f)==2: json.dump(f,open('purchase-work/b18.flt.json','w'))
full=json.load(open('purchase-work/b18.flt.json'))
new={'status':full[:1],'date':full[1:],'both':full,'none':[]}[sys.argv[1]]
C.change({i:{'advancedSetting':{'filters':json.dumps(new,separators=(',',':')) if new else ''}} for i in ids},'filter of the sums: '+sys.argv[1])
