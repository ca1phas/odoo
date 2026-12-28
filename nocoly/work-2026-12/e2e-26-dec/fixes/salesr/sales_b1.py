"""E2E-SALES-B1: Recreate keeps the quantities of an optional section"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
import pickle
LN='6ab0c740e43d174ab37535b2'; MARK='6b2fa8be3c113f177064964a'
JS=r"""// Was this heading made by Recreate, together with its order? Then its lines keep the quantities they were copied with (as Duplicate does in Odoo). ES5.
function txt(v){return v===undefined||v===null?'':(typeof v==='object'?JSON.stringify(v):String(v)).trim();}
function at(v){var m=txt(v).match(/(\d{4})\D(\d{1,2})\D(\d{1,2})\D+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);return m?Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0))/1000:0;}
var o=at(input.order_made),l=at(input.line_made),from=txt(input.made_again_from);
output={copied:(txt(input.what)==='off'&&from&&o&&l&&Math.abs(l-o)<=20)?'yes':'no',seen:txt(input.order_made)+' / '+txt(input.line_made)+' / '+(from||'-')};
"""
f=Flow('6b2e1d7ee4b29d3f7ddf1839','E2E-SALES-B1',lane='salesr')
try:
    T=f.id('Optional Line is ticked or unticked on a heading'); W0=f.id('What does it ask for?'); O=f.id('Its order, while it is a quotation'); y=f.id('Yes, a quotation'); first=f.id('The products it is about')
    ins=[dict(name=n,value=v,type=None,nodeId='') for n,v in (('what',f'${W0}-what$'),('made_again_from',f'${O}-{MARK}$'),('order_made',f'${O}-ctime$'),('line_made',f'${T}-ctime$'))]
    C=f.add(y,CODE,'Did Recreate copy this heading?',action='102'); f.set(C,dict(actionId='102',code=JS,inputDatas=ins)); f.results(C,dict(what='off',made_again_from='S1',order_made='2026-12-26 10:00:00',line_made='2026-12-26 10:00:01'))
    had=set(f.nodes); f.add(C,BRANCH,'Is it a copied heading?',extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2,p
    order=[r['id'] for r in f.rows]; a=[x for x in p if order.index(x)<order.index(first)][-1]; b=[x for x in p if x!=a][0]
    me=dict(nodeId=C,nodeName='Did Recreate copy this heading?',nodeType=CODE,appType=12,actionId='102',filedId='copied',filedValue='copied',filedTypeId=2,enumDefault=0,sourceType=0)
    con=lambda v:[[{**me,'conditionId':'1','conditionValues':[dict(nodeId='',controlId='',value=v)]}]]
    f.set(a,lambda d:d.update(name='No, it was ticked by hand',operateCondition=con('no'),conditions=con('no'))); f.set(b,lambda d:d.update(name='Yes, the quantities stay',operateCondition=con('yes'),conditions=con('yes')))
    rem=f.d('Remember what was done'); u=f.add(b,ACTION,'Remember it as done (copied heading)',action='2',ws=LN); f.set(u,dict(appId=LN,appType=1,actionId='2',selectNodeId=T,fields=rem['fields']))
    f._read(); f.show()
except BaseException: f.drop(); raise
pickle.dump(f.__dict__,open('fixes/salesr/sales_b1.pkl','wb'))
