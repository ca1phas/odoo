import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Manufacturing Orders','MRPB-G1','mrp')
c=w.c('# Planned Work Orders (Service)'); print({k:c[k] for k in ('controlId','type','dataSource','sourceControlId','enumDefault')}, c['advancedSetting'])
for n in ('Plan','Unplan'):
    b=w.button(n); print(n,json.dumps({k:v for k,v in b.items() if v not in (None,'',[],{})},ensure_ascii=False)[:2500])
