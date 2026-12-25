"""python3 lb/prod.py ALL|PART [publish]   Produce goes on by itself once stock has followed the components, instead of asking to press again"""
import sys
from lib import *
from lib import _wf,_fn
MO=ws_id('Manufacturing Orders'); CT='6b200bba6833155b66a63a4e'; STATE='6b200bba6833155b66a63a39'
wid={'ALL':'6b200e7b7550ca82e61f3b4e','PART':'6b2939bee4b29d3f7dd88f2f'}[sys.argv[1]]
f=Flow(wid,'MRP-B19','mrp')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==0); sn=f.nodes[st]['name']; A=f.id('A component on its way to stock'); B=f.id('The order, while components are handed over'); H=f.det[f.id('Stock follows its components first')]
    D=next(r['id'] for r in f.rows if r['type']==BRANCH and r['name'].startswith('Are its components in stock')); i=[r['id'] for r in f.rows].index(D); Y=f.rows[i+1]['id']; assert f.rows[i+1]['type']==PATH
    old=copy.deepcopy(f.det[Y]['conditions']); draft=next(g for g in old if len(g)==1 and g[0]['filedId']==STATE); assert len(old)==2,old
    fnd=lambda n,cid: cond(n,f.nodes[n]['name'],7,'406','rowid','Record ID',2,cid)
    notdraft=lambda: dict(copy.deepcopy(draft[0]),conditionId='10')
    had=set(f.nodes); f.add(B,BRANCH,'Does stock still follow its components?',extra={'gatewayType':2}); br=next(i for i,r in f.nodes.items() if i not in had and r['type']==BRANCH); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]
    c=[[fnd(A,'7'),notdraft()],[fnd(B,'7'),notdraft()]]
    f.set(ps[0],lambda d:d.update(name='Yes: that comes first',operateCondition=c,conditions=c)); f.set(ps[1],lambda d:d.update(name='No',operateCondition=[],conditions=[]))
    x=f.add(ps[0],SUB,'Stock follows its components now',ws=MO); f.set(x,{k:v for k,v in H.items() if k in ('appId','appType','selectNodeId','executeType','subProcessId','subProcessName','nextExecute','fields','executeAllCount')})
    def again(after,src,name):
        d=f.det[src]; n=f.add(after,SEARCH,name,action='406',ws=d['appId']); fl=json.loads(json.dumps(d['filters']).replace(src,n).replace(json.dumps(f.nodes[src]['name'],ensure_ascii=True)[1:-1],json.dumps(name,ensure_ascii=True)[1:-1]))
        f.set(n,{'appId':d['appId'],'appType':1,'actionId':'406','executeType':2,'filters':fl,'sorts':d.get('sorts') or []}); return n
    a2=again(br,A,'A component still on its way to stock'); b2=again(a2,B,'The order, while components are still handed over')
    nm='The order, once stock has followed'; o=f.add(b2,SEARCH,nm,action='406',ws=MO); f.set(o,{'appId':MO,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(o,nm,7,'406','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')])]]}]})
    new=[[fnd(a2,'8'),fnd(b2,'8')],draft]
    f.set(Y,lambda d:d.update(operateCondition=new,conditions=new))
    # the components transfer as it is now, not as it was when the button was pressed: stock may have made a new one
    names=[]
    for k in [k for k in f.nodes if k not in (o,)]:
        if k in had:
            hit=[]
            def walk(z):
                if isinstance(z,dict):
                    if z.get('nodeId')==st and CT in (z.get('controlId'),z.get('filedId')): z['nodeId']=o; z['nodeName']=nm; z['nodeType']=7; z['actionId']='406'; hit.append(1)
                    for v in z.values(): walk(v)
                elif isinstance(z,list): [walk(v) for v in z]
            t=copy.deepcopy(f.det[k]); walk(t)
            if hit:
                if f.nodes[k]['type']==PATH: f.set(k,lambda d,t=t:d.update(operateCondition=t['conditions'],conditions=t['conditions']))
                else: f.set(k,lambda d,t=t:d.update(filters=t['filters']))
                names.append(f.nodes[k]['name'])
    print('re-pointed:',names)
    for r in f.rows[:16]: print('  '*r['depth']+(r['name'] or '-'),r['type_name'])
    if 'publish' in sys.argv: f.publish(['Does stock still follow its components?','Yes: that comes first','No','Stock follows its components now','A component still on its way','The order, while components are still handed over',nm,'Yes']+names,'Produce waits until stock has followed the components and then goes on by itself, instead of asking to press again')
    else: f.diff(); f.drop()
except Exception as e: print('ERROR',type(e).__name__,e); f.drop(); raise
