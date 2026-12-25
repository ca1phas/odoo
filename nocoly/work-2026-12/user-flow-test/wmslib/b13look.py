import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for n in ['Bill of Materials','Bills of Materials','BoM Lines','Bill of Materials Lines','Product Variants','Products']:
    try: w=Sheet(n,'MRP-B13','wms')
    except BaseException as e: print(n,'ERR',str(e)[:200]); continue
    print('##',n, w.id if hasattr(w,'id') else '')
    for c in (w.controls):
        print('  ',c['controlId'],c['controlName'],c['type'],c.get('alias'),c.get('dataSource','')[:30],c.get('fieldPermission'))
