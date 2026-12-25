from fixlib import *
import glob
L=Sheet('Purchase Order Lines','PURCHASE-B4','purchase'); n='The Same Product on Other Orders'; i=L.c(n)['controlId']
b=sorted(glob.glob(f'{FIX}/backup/{L.id}.fields.*'),key=os.path.getmtime)
for p in b[-3:]:
    c=[x for x in json.load(open(p)) if x['controlId']==i][0]; print(p[-13:],[(x['controlId'][-6:],x['filterType'],x['emptyRule']) for x in json.loads(c['advancedSetting']['resultfilters'])])
old=[x for x in json.load(open(b[-2])) if x['controlId']==i][0]['advancedSetting']['resultfilters']
L.change({n:{'advancedSetting':{'resultfilters':old}}},'the filter as it was before today')
print([(x['controlId'][-6:],x['filterType'],x['emptyRule']) for x in json.loads(L.c(n)['advancedSetting']['resultfilters'])])
