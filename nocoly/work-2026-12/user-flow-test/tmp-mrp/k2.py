import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Manufacturing Orders','MRPB-G1','mrp')
for c in w.load() or w.ctrls if hasattr(w,'ctrls') else []: pass
print([k for k in vars(w)])
c=w.c('6b2ac73fbb0a1fd6d9c22c43'); print(c['controlName'],c['type'],c['dataSource'],c['enumDefault'],c['advancedSetting'].get('filters'), c.get('desc'), c.get('hint'))
o=Sheet('Work Orders','MRPB-G1','mrp'); st=o.c('Status'); print(st['controlId'],[(x['key'],x['value'],x.get('isDeleted')) for x in st['options']])
import subprocess
for i in ('6b2e3004ffa867db917d44e2','6b2e3007becccd95cfc7e55c','6b2e302ee4b29d3f7dee810b'):
    p=_wf.get_process(s,i) if hasattr(_wf,'get_process') else None
print(wf_info('6b2e3007becccd95cfc7e55c'))
f=Flow('6b2e3007becccd95cfc7e55c','MRPB-G1','mrp'); f.show(); print(json.dumps({k:v for k,v in f.d('Its work orders lose their planned times').items() if v not in (None,'',[],{})},ensure_ascii=False)[:3500]); f.drop()
