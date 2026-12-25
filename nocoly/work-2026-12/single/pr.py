import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
A=ws_id('Products'); V=ws_id('Product Variants')
def L(ws,flt=[],n=3):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'pageIndex':1,'pageSize':n,'status':1,'filterControls':flt,'sortControls':[{'controlId':'ctime','isAsc':False}]}); r=r.get('data',r); return r.get('data') if isinstance(r,dict) else r
for x in ([{'rowid':a} for a in sys.argv[1:]] or L(A)):
    v=L(V,[{'controlId':'6aa90c7d4a22ad87b728e9f0','dataType':29,'spliceType':1,'filterType':24,'values':[x['rowid']]}],50)
    print(x['rowid'],x.get('ctime'),repr(x.get('6aa8ea0c4a22ad87b728cf0c')),'variants',[(y['rowid'][:8],y.get('6aa90cd04720c515252bf923'),y.get('ctime')) for y in v])
