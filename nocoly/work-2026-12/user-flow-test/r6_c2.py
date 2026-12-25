import r5_new as N
from r5_new import *
N.LANE='finance'; W='6b2e29d6ffa867db91768ca8'
f=mk(W,'FIN-B7'); n='Clear the form for next time'
sh=lambda t: print(t,[(x['fieldId'][-4:],x['fieldValue'],x['isClear']) for x in f.d(n)['fields']])
fs=[{'fieldId':'6b2abc3a60452c88e555b348','type':2,'fieldValue':'','isClear':True},{'fieldId':'6b2e29854c38d63d3e83f348','type':15,'fieldValue':'','isClear':True},{'fieldId':'6b2e29854c38d63d3e83f349','type':36,'fieldValue':'0'}]
f.set(n,{'fields':fs}); sh('min')
u=f.det[f.id(n)]; print({k:v for k,v in u.items() if k!='fields' and v not in(None,'',[],{})})
from fixlib import _fn
d=_fn.get_node_detail(s,'6ad9e5b04c214f5981bdde03','6ad9e5ca8f86b28656c73a1c',6); d=d.get('data',d); print({k:v for k,v in d.items() if k not in('fields','flowNodeMap','controls','appList') and v not in(None,'',[],{})})
