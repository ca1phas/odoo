"""python3 lb/many.py [publish]   an order with more than 100 lots of one component can be taken apart: beyond 100 lines the lots come back one after the other"""
import sys
from lib import *
from lib import _wf,_fn
SMV='6ac327555e337edf2bf1bfac'; LL='6ac327555e337edf2bf1bfaa'; LN='6ac3239c0e590eb436fe2de9'; QTY='6ac3239c0e590eb436fe2de4'; LT='6ac327555e337edf2bf1bfb4'; FROM='6ac327555e337edf2bf1bfa8'
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1); SN='Unbuild Orders Sub - One of more than 100 lots comes back'
m=Sheet('Stock Moves'); MT='6ac327555e337edf2bf1bf5c'; MS=[c['controlId'] for c in m.controls if c['controlName']=='Source Location' and c['type']==29][0]
f=Flow('6b2a0235ffa867db911675d4','MRP-B19','mrp')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==0); sn=f.nodes[st]['name']; mv=f.id('Its stock move (Draft)'); part=f.id('Its part of the quantity'); create=f.d('Their detailed operations')
    MOVED=next(i['value'] for i in f.d('How much of each lot comes back')['inputDatas'] if i['name']=='moved'); print('fields',MT,MS,MOVED,st)
    this=lambda n,nm,nt,act: cond(n,nm,nt,act,SMV,'Stock Move',29,'33',[ref(st,sn,0,'','rowid','Record ID')],1)
    def total(after,name,cid,rt):
        n=f.add(after,FORMULA,name,action='107',ws=SML); f.set(n,{'appId':SML,'appType':1,'actionId':'107','execute':True,'reportControlId':cid,'reportType':rt,'nullZero':True,'filters':[{'spliceType':1,'conditions':[[this(n,name,18,'107')]]}]}); return n
    CN='How many lines went through it'; c=total(mv,CN,'',0)
    had=set(f.nodes); f.add(c,BRANCH,'More than a hundred lines?',extra={'gatewayType':2,'moveType':1}); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(ps)==2,ps
    k=[[cond(c,CN,9,'107','number_fx_id','Result',6,'13',[const('100')])]]
    f.set(ps[0],lambda d:d.update(name='No',operateCondition=k,conditions=k)); f.set(ps[1],lambda d:d.update(name='Yes: one after the other',operateCondition=[],conditions=[]))
    a=total(ps[1],'How much went through it',QTY,3)
    LNm='All its lots'; l=f.add(a,MANY,LNm,action='400',ws=SML); f.set(l,{'appId':SML,'appType':1,'actionId':'400','executeType':2,'sorts':[{'controlId':'ctime','isAsc':True}],'filters':[{'spliceType':1,'conditions':[[this(l,LNm,13,'400'),cond(l,LNm,13,'400',LL,'Lot/Serial Number',29,'31',en=1)]]}]})
    x=f.add(l,SUB,'Each lot comes back in its turn',ws=SML); f.set(x,{'appId':SML,'appType':1,'selectNodeId':l,'executeType':2,'subProcessId':F.get('manysub',''),'subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    if 'manysub' not in F:
        f._read(); F['manysub']=f.det[x]['subProcessId']; sv(); U=F['manysub']; print('new sub-process',U)
        _wf.rename_process(s,U,SN,'Brings one lot back when an order with more than 100 lines of a component is taken apart, as long as something is still wanted.')
        v0=_wf.get_process_config(s,'6b0f821ed65a9e3ec9a2a6dd')['processVariables'][0]; var=lambda i,d: dict(v0,controlId=i,controlName=i,desc=d)
        _wf.save_process_config(s,U,{'isSaveVariables':True,'processVariables':[var('move','The new stock move'),var('demand','What comes back in all'),var('moved','The quantity of the earlier stock move'),var('all','The quantity of all its lines')]})
        g=mk(U,'MRP-B19','mrp'); gs=next(i for i,r in g.nodes.items() if r['type']==0); gn=g.nodes[gs]['name']
        MN='Its new stock move'; n=g.add(gs,SEARCH,MN,action='406',ws=SM); g.set(n,{'appId':SM,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,MN,7,'406','rowid','Record ID',2,'1',[parref('move','move')])]]}]})
        BN='What came back before it'; b=g.add(n,FORMULA,BN,action='107',ws=SML); g.set(b,{'appId':SML,'appType':1,'actionId':'107','execute':True,'reportControlId':QTY,'reportType':3,'nullZero':True,'filters':[{'spliceType':1,'conditions':[[cond(b,BN,18,'107',SMV,'Stock Move',29,'33',[ref(n,MN,7,'406','rowid','Record ID')],1)]]}]})
        q=g.add(b,CODE,'Its part',action='102'); code="""// One lot of a movement with more than 100 lines comes back: as much of it as is still wanted, in the order of the lines (Odoo 19 mrp.unbuild).
// In: qty (this line), moved (the movement, in its own unit), all (the sum of its lines), demand (what comes back in all),
// before (what the lines before this one brought back already). Out: qty, any ('1' when some of it comes back).
function num(v){var n=parseFloat(String(v===undefined||v===null?'':v).replace(/,/g,''));return isNaN(n)?0:n;}
function r4(x){return Math.round(x*10000)/10000;}
var all=num(input.all),f=all>0?num(input.moved)/all:0,t=r4(Math.min(num(input.demand)-num(input.before),num(input.qty)*f));
output={qty:String(t>0?t:0),any:t>0?'1':'0'};
"""
        I=[('qty',f'${gs}-{QTY}$','1'),('moved',f'${PAR}-moved$','110'),('all',f'${PAR}-all$','110'),('demand',f'${PAR}-demand$','3'),('before',f'${b}-number_fx_id$','1')]
        g.set(q,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':i,'value':v} for i,v,_ in I],'code':code}); r=_fn.test_code(s,U,q,code,[{'name':i,'value':t,'type':2} for i,_,t in I],action_id='102'); print('code',str(r)[:200])
        hd=set(g.nodes); g.add(q,BRANCH,'Does some of it come back?',extra={'gatewayType':2}); gp=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in hd]
        y=[[cond(q,'Its part',14,'102','any','any',2,'1',[const('1')],at=12)]]; g.set(gp[0],lambda d:d.update(name='Yes',operateCondition=y,conditions=y)); g.set(gp[1],lambda d:d.update(name='No: enough came back',operateCondition=[],conditions=[]))
        FL=[]; rel=lambda o,node,nm,nt,act,ws,fid,fname: {**{k:v for k,v in o.items() if k in ('fieldId','type','enumDefault','sourceControlType','alias','sourceType')},'nodeAppType':1,'nodeId':node,'sureNodeId':node,'nodeName':nm,'nodeAppId':ws,'nodeTypeId':nt,'nodeActionId':act,'fieldValue':'','fieldValueId':fid,'fieldValueName':fname,'fieldValueType':'29'}
        for o in create['fields']:
            i=o['fieldId']
            if i==QTY: o=dict(o,fieldValue=f'${q}-qty$')
            elif i==LN: o=dict(o,fieldValue='')
            elif i==LL: o=rel(o,gs,gn,0,'',SML,LL,'Lot/Serial Number')
            elif i==LT: o=rel(o,n,MN,7,'406',SM,MT,'Transfer')
            elif i==FROM: o=rel(o,n,MN,7,'406',SM,MS,'Source Location')
            elif o.get('nodeId')==mv: o=dict(o,nodeId=n,sureNodeId=n,nodeName=MN,nodeTypeId=7,nodeActionId='406')
            FL.append(o)
        w=g.add(gp[0],ACTION,'Its detailed operation',action='1',ws=SML); g.set(w,{'appId':SML,'appType':1,'actionId':'1','selectNodeId':'','fields':FL})
        g.show(); r=_wf.publish(s,U,True); print('sub',r.get('isPublish'),r.get('processWarnings'))
    f.set(x,lambda d:d.update(subProcessId=F['manysub'],fields=[{'fieldId':i,'type':2,'enumDefault':0,'fieldValue':v} for i,v in (('move',f'${mv}-rowid$'),('demand',f'${part}-demand$'),('moved',MOVED),('all',f'${a}-number_fx_id$'))]))
    for r in f.rows: print('  '*r['depth']+(r['name'] or '-'),r['type_name'])
    if 'publish' in sys.argv: f.publish([CN,'More than a hundred lines?','No','Yes: one after the other','How much went through it',LNm,'Each lot comes back in its turn'],'An order with more than 100 lots of one component can be taken apart: beyond 100 lines the lots come back one after the other')
    else: f.diff(); f.drop()
except Exception as e: print('ERROR',type(e).__name__,e); f.drop(); raise
