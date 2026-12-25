"""python3 lb/oneway_child.py [publish]   a lot that leaves the stock again (a by-product) is taken where that very lot lies; when it is not there Inventory chooses"""
import sys
from lib import *
from lib import _wf,_fn
F=json.load(open('lb/turn.json')); U=F['manysub']; ST='6ac323b20e590eb436fe2e1c'; LOC=ws_id('Locations'); LL='6ac327555e337edf2bf1bfaa'; FROM='6ac327555e337edf2bf1bfa8'
SLOC='6ac327555e337edf2bf1bf4c'; PATH_='6ac322a50e590eb436fe2d77'; PROD='6ac327555e337edf2bf1bf62'
g=Flow(U,'MRP-B19','mrp')
try:
    gs=next(i for i,r in g.nodes.items() if r['type']==0); gn=g.nodes[gs]['name']; n=g.id('Its new stock move'); MN=g.nodes[n]['name']; q=g.id('Its part'); w=g.id('Its detailed operation')
    b0=next(r['id'] for r in g.rows if r['type']==BRANCH); y=[r['id'] for r in g.rows if r['type']==PATH][0]; assert g.nodes[y]['name']=='Yes'
    KN='Does it leave the stock?'; k=g.add(y,CODE,KN,action='102'); code="""// Goods that leave the stock (a by-product of the order) must be taken where their lot lies; goods that come back from production only get their lot.
// In: usage (the kind of the place the goods leave), qty (how many). Out: out ('1' when they leave a place of our own), need (qty as a number).
var u=String(input.usage==null?'':typeof input.usage==='object'?JSON.stringify(input.usage):input.usage);
output={out:/0dd190ef-13b5-416f-8ef0-cb9345fcdb6c|c9ff054a-02b0-428f-8409-0c7c7cbc0cb5|internal|transit/i.test(u)?'1':'0',need:Number(String(input.qty==null?'':input.qty).replace(/,/g,''))||0};
"""
    I=[('usage',f'${n}-6b10cb06a62994a5e396e976$','["0dd190ef-13b5-416f-8ef0-cb9345fcdb6c"]'),('qty',f'${q}-qty$','2')]
    g.set(k,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':i,'value':v} for i,v,_ in I],'code':code}); r=_fn.test_code(s,U,k,code,[{'name':i,'value':t,'type':2} for i,_,t in I],action_id='102'); print('code',str(r)[:300])
    had=set(g.nodes); g.add(k,BRANCH,'Which way does it go?',extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2
    c=lambda v:[[cond(k,KN,14,'102','out','out',2,'1',[const(v)],at=12)]]
    g.set(p[0],lambda d:d.update(name='Into stock',operateCondition=c('0'),conditions=c('0'))); g.set(p[1],lambda d:d.update(name='Out of stock',operateCondition=[],conditions=[]))
    LN='The place it leaves'; l=g.add(p[1],SEARCH,LN,action='406',ws=LOC); g.set(l,{'appId':LOC,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(l,LN,7,'406','rowid','Record ID',2,'1',[ref(n,MN,7,'406',SLOC,'Source Location')])]]}]})
    BN='Where that lot lies'; b=g.add(l,SEARCH,BN,action='406',ws=ST); o=lambda *a,**e: cond(b,BN,7,'406',*a,**e)
    g.set(b,{'appId':ST,'appType':1,'actionId':'406','executeType':2,'sorts':[{'controlId':'ctime','isAsc':True}],'filters':[{'spliceType':1,'conditions':[[o('6ac3276091143e1169ecc22d','Product',29,'9',[ref(n,MN,7,'406',PROD,'Product')],en=1),o('6ac3276091143e1169ecc227','Lot/Serial Number',29,'9',[ref(gs,gn,0,'',LL,'Lot/Serial Number')],en=1),
        o('6afbc9647b4a28f4aa6763f7','Location Path',2,'5',[ref(l,LN,7,'406',PATH_,'Full Location Path')],en=1),o('6ac323b70e590eb436fe2e2a','Free To Use',31,'14',[ref(k,KN,14,'102','need','need',12)],en=1),
        o('6ac3276091143e1169ecc22b','Package',29,'32',en=1),o('6ac3276091143e1169ecc229','Owner',29,'32',en=1)]]}]})
    had=set(g.nodes); g.add(b,BRANCH,'Is that lot there?',extra={'gatewayType':2}); z=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in had]
    t=[[cond(b,BN,7,'406','rowid','Record ID',2,'7')]]; g.set(z[0],lambda d:d.update(name='Yes: it is taken there',operateCondition=t,conditions=t)); g.set(z[1],lambda d:d.update(name='No: Inventory chooses',operateCondition=[],conditions=[]))
    fl=copy.deepcopy(g.det[w]['fields'])
    for x in fl:
        if x['fieldId']==FROM: x.update(nodeId=b,sureNodeId=b,nodeName=BN,nodeTypeId=7,nodeActionId='406',nodeAppId=ST,nodeAppType=1,fieldValueId='6ac3276091143e1169ecc225',fieldValueName='Location',fieldValueType='29')
    a=g.add(z[0],ACTION,'Its detailed operation, where it lies',action='1',ws=SML); g.set(a,{'appId':SML,'appType':1,'actionId':'1','selectNodeId':'','fields':fl})
    g.show()
    if 'publish' in sys.argv: g.publish([KN,'Which way does it go?','Into stock','Out of stock',LN,BN,'Is that lot there?','Yes: it is taken there','No: Inventory chooses','Its detailed operation, where it lies'],"A by-product is taken back with the lot its order made, where that lot lies")
    else: g.drop()
except Exception as e: print('ERROR',type(e).__name__,e); g.drop(); raise
