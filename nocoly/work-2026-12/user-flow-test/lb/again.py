"""python3 lb/again.py [publish]   a serial number that an earlier unbuild order brought back does not come back a second time (Odoo 19 mrp.unbuild: previously_unbuilt_lots)"""
import sys
from lib import *
from lib import _wf,_fn
F=json.load(open('lb/turn.json')); U=F['manysub']; UB='6b29ff7360452c88e554e7f3'; LOTS=ws_id('Lots & Serial Numbers'); LL='6ac327555e337edf2bf1bfaa'; SMV='6ac327555e337edf2bf1bfac'
g=Flow(U,'MRP-B19','mrp')
try:
    gs=next(i for i,r in g.nodes.items() if r['type']==0); gn=g.nodes[gs]['name']; p0=g.id('Into stock')
    EN='Its earlier stock move'; e=g.add(p0,SEARCH,EN,action='406',ws=SM); g.set(e,{'appId':SM,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(e,EN,7,'406','rowid','Record ID',2,'1',[ref(gs,gn,0,'',SMV,'Stock Move')])]]}]})
    NN='That number, as it is now'; n=g.add(e,SEARCH,NN,action='406',ws=LOTS); g.set(n,{'appId':LOTS,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,NN,7,'406','rowid','Record ID',2,'1',[ref(gs,gn,0,'',LL,'Lot/Serial Number')])]]}]})
    HN='An unbuild order that brought it back before'; h=g.add(n,SEARCH,HN,action='406',ws=UB); o=lambda *a,**k: cond(h,HN,7,'406',*a,**k)
    g.set(h,{'appId':UB,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[o('6b29ff7460452c88e554e7fd','Manufacturing Order',29,'33',[ref(e,EN,7,'406','6b200bc17b41a95eb722be58','Production Order for components')],en=1),
        o('6b2e9400ee32e0febcf54ab3','Lots Made',29,'33',[ref(gs,gn,0,'',LL,'Lot/Serial Number')],en=2),o('6b29ff743c113f17705ed42a','Status',11,'9',[const({'key':'6dcdc924-82e6-4460-8ad9-dc993634be4c','value':'Done'})])]]}]})
    KN='Did this number come back before?'; k=g.add(h,CODE,KN,action='102'); code="""// A serial number is one unit: when an earlier unbuild order of the same manufacturing order brought it back, or it is in our stock already,
// the next number of the order comes back instead (Odoo 19 mrp.unbuild, previously_unbuilt_lots). A lot can come back in parts.
// In: tracking (how the product is tracked), found (the earlier unbuild order), onhand (how many of this number we have now). Out: again ('1' or '0').
var t=String(input.tracking==null?'':typeof input.tracking==='object'?JSON.stringify(input.tracking):input.tracking);
var f=String(input.found==null?'':input.found).trim(),n=Number(String(input.onhand==null?'':input.onhand).replace(/,/g,''))||0;
output={again:/6b007aa7-9beb-499b-a879-34994f220fdf|serial/i.test(t)&&((f!==''&&f!=='[]'&&f!=='null')||n>0)?'1':'0'};
"""
    I=[('tracking',f'${gs}-6b29fb6fbb0a1fd6d9c15d31$','["6b007aa7-9beb-499b-a879-34994f220fdf"]'),('found',f'${h}-rowid$',''),('onhand',f'${n}-6b2d190e3c113f177063c2a2$','0')]
    g.set(k,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':i,'value':v} for i,v,_ in I],'code':code}); r=_fn.test_code(s,U,k,code,[{'name':i,'value':t,'type':2} for i,_,t in I],action_id='102'); print('code',str(r)[:200])
    had=set(g.nodes); g.add(k,BRANCH,'Is it free to come back?',extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2
    c=[[cond(k,KN,14,'102','again','again',2,'1',[const('0')],at=12)]]; g.set(p[0],lambda d:d.update(name='Yes: it comes back',operateCondition=c,conditions=c)); g.set(p[1],lambda d:d.update(name='No: the next number is taken',operateCondition=[],conditions=[]))
    g.show()
    if 'publish' in sys.argv: g.publish([EN,NN,HN,KN,'Is it free to come back?','Yes: it comes back','No: the next number is taken'],'A serial number that an earlier unbuild order brought back does not come back a second time: the next number of the order is taken')
    else: g.drop()
except Exception as e: print('ERROR',type(e).__name__,e); g.drop(); raise
