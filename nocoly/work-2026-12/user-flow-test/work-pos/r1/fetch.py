import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS System','POS-B11','pos')
for c in w.controls:
    a=c.get('advancedSetting') or {}
    big=[k for k,v in a.items() if isinstance(v,str) and len(v)>20000]
    if big or 'Terminal' in c['controlName']: print(c['controlId'],c['type'],c['controlName'],{k:len(str(v)) for k,v in a.items()})
c=w.c('Terminal Cashier Screen'); a=c['advancedSetting']
for k,v in a.items():
    if len(str(v))>20000: open('work-pos/r1/live_'+k+'.txt','w').write(v); print(k,v[:80].replace('\n',' '))
