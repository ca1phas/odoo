import sys; sys.path.insert(0,'.')
from fixlib import *
w='6b2ba3e1ffa867db912a63af'
f=Flow(w,'SALES-B6','sales')
def p(x,cut=1800):
    d=f.d(x); d.pop('code',None); print('##',x, json.dumps({k:v for k,v in d.items() if v not in (None,'',[],{},False)},ensure_ascii=False)[:cut])
for x in ['Mark this run','Note this run on the line','Let the price list go first','The line, if no later run has marked it']: p(x)
print(f.code('Mark this run')); print('-----'); print(f.code('Has the price list been applied?'))
p('Can its products be worked out?',300)
for i in ['6b2ba3f4becccd95cf461cd1','6b2ba3f4becccd95cf461cd2','6b2ba400fde3866cd83616d6']: p(i,1500)
p('The products of a combo were not added',900)
unlock(w)
