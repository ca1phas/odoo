from fixlib import *
from fixlib import _fn,_clean
def g(p,n,t=16):
    d=_fn.get_node_detail(s,p,n,t); return _clean(d.get('data',d))
pid=open('g15.id').read().strip()
a=g('6ab2d6a0a2c872a5c1408ae6','6aed2d68ba9d7081028913e4'); b=g(pid,'6b2e308cffa867db917d9120'); a2=g(pid,'6b2e308bbecccd95cfc8d8ff',13)
for k in sorted(set(a)|set(b)): 
    if a.get(k)!=b.get(k): print(k,'|',str(a.get(k))[:120],'|',str(b.get(k))[:120])
print({k:v for k,v in a2.items() if v})
S='6b2e308de4b29d3f7deeb984'; print({k:v for k,v in g(S,'6b2e308de4b29d3f7deeb986',0).items() if v})
