import sys; sys.path.insert(0,'.')
from fixlib import *
w='6b2ba3e1ffa867db912a63af'
f=Flow(w,'SALES-B7','sales')
def p(x,cut=1500):
    d=f.d(x); d.pop('code',None); print('##',x, json.dumps({k:v for k,v in d.items() if v not in (None,'',[],{},False)},ensure_ascii=False)[:cut])
for i in ['6b2ba419e4b29d3f7d63ccd6','6b2ba435f628c04aa376bc57','6b2ba419e4b29d3f7d63cd16']: p(i)
unlock(w)
