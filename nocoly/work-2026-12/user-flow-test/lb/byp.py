"""the lots of by-products are named on their order, also when their transfer is validated later by hand"""
import sys
from lib import *
from lib import _wf,_fn
MO=ws_id('Manufacturing Orders'); LT='6ac327555e337edf2bf1bfb4'; LL='6ac327555e337edf2bf1bfaa'; LS='6ac3239c0e590eb436fe2dec'; BPT='6b29ff3f3c113f17705ed3ff'; MADE='6b2e2dc1bb0a1fd6d9c6e890'; CLOSED='6b2aae894c38d63d3e7f4aef'; CAT='6ac3caa791143e1169ecd181'
NAMER='6b2e2e46e4b29d3f7dec72d3'; CLOSER='6b2aae8ee4b29d3f7da03467'
DONE_L=[const({'key':'74349f32-44c3-4958-918a-76e94e66c1de','value':'Done'})]
# 1. the sub-process that names one lot knows by-products too
f=Flow(NAMER,'MRP-B19','mrp')
try:
    if not any(r['name']=='Was it a by-product?' for r in f.rows):
        gs=next(i for i,r in f.nodes.items() if r['type']==0); gn=f.nodes[gs]['name']; old=f.det[f.id('It joins the lots made')]
        last=[r['id'] for r in f.rows if r['type']==PATH and r['name']=='No'][-1]
        nm='The order it is a by-product of'; n=f.add(last,SEARCH,nm,action='406',ws=MO); f.set(n,{'appId':MO,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,nm,7,'406',BPT,'By-Products Transfer',29,'33',[ref(gs,gn,0,'',LT,'Transfer')],1)]]}]})
        had=set(f.nodes); f.add(n,BRANCH,'Was it a by-product?',extra={'gatewayType':2}); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; c=[[cond(n,nm,7,'406','rowid','Record ID',2,'7')]]
        f.set(ps[0],lambda d:d.update(name='Yes',operateCondition=c,conditions=c)); f.set(ps[1],lambda d:d.update(name='No',operateCondition=[],conditions=[]))
        k=f.add(ps[0],ACTION,'It joins the lots made as well',action='2',ws=MO); f.set(k,{'appId':MO,'appType':1,'actionId':'2','selectNodeId':n,'executeType':0,'fields':old['fields']})
        f.show(); f.publish(['The order it is a by-product of','Was it a by-product?','It joins the lots made as well','Yes','No'],'The lot of a by-product is named under Lots Made of its order')
    else: f.drop()
except Exception as e: print('ERROR',e); f.drop(); raise
