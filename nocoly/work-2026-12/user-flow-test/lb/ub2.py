"""an unbuild order names the lots it took apart and the lots that came back, before it is done (a done one is locked)"""
import sys
from lib import *
from lib import _wf,_fn
UB=ws_id('Unbuild Orders'); K=json.load(open('lb/ub.json')); LT='6ac327555e337edf2bf1bfb4'; LL='6ac327555e337edf2bf1bfaa'; LS='6ac3239c0e590eb436fe2dec'
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1); SN='Unbuild Orders Sub - A lot is named on the order'
f=Flow('6b2a022dffa867db9116646b','MRP-B19','mrp')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==0); sn=f.nodes[st]['name']; last=f.id('Inventory validates the components')
    def lines(after,name,tr):
        t=f.id(tr); n=f.add(after,MANY,name,action='400',ws=SML)
        f.set(n,{'appId':SML,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[[cond(n,name,13,'400',LT,'Transfer',29,'33',[ref(t,tr,6,'1','rowid','Record ID')],1),cond(n,name,13,'400',LL,'Lot/Serial Number',29,'31',en=1),cond(n,name,13,'400',LS,'Status',11,'9',[const({'key':'74349f32-44c3-4958-918a-76e94e66c1de','value':'Done'})])]]}],'executeType':2}); return n
    def each(after,name,src,side):
        x=f.add(after,SUB,name,ws=SML); f.set(x,{'appId':SML,'appType':1,'selectNodeId':src,'executeType':2,'subProcessId':F.get('ubsub',''),'subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000})
        if 'ubsub' not in F:
            f._read(); F['ubsub']=f.det[x]['subProcessId']; sv(); U=F['ubsub']; _wf.rename_process(s,U,SN,'Puts the lot of one stock move line under Lots Used or Lots Made of an unbuild order.')
            v0=_wf.get_process_config(s,'6b0f821ed65a9e3ec9a2a6dd')['processVariables'][0]
            _wf.save_process_config(s,U,{'isSaveVariables':True,'processVariables':[dict(v0,controlId='order',controlName='order',desc='The unbuild order'),dict(v0,controlId='side',controlName='side',desc='used or made')]})
            g=mk(U,'MRP-B19','mrp'); gs=next(i for i,r in g.nodes.items() if r['type']==0); gn=g.nodes[gs]['name']
            q=g.add(gs,CODE,'Used or made?',action='102'); code="// a branch cannot read a parameter of the process, a result of a step it can\noutput={side:String(input.side||'').trim()};"
            g.set(q,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':'side','value':f'${PAR}-side$'}],'code':code}); _fn.test_code(s,U,q,code,[{'name':'side','value':'used','type':2}],action_id='102')
            n=g.add(q,SEARCH,'The unbuild order',action='406',ws=UB); g.set(n,{'appId':UB,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,'The unbuild order',7,'406','rowid','Record ID',2,'1',[parref('order','order')])]]}]})
            had=set(g.nodes); g.add(n,BRANCH,'Was it taken apart?',extra={'gatewayType':2}); ps=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in had]
            c=[[cond(q,'Used or made?',14,'102','side','side',2,'1',[const('used')],at=12)]]
            g.set(ps[0],lambda d:d.update(name='Yes',operateCondition=c,conditions=c)); g.set(ps[1],lambda d:d.update(name='No, it came back',operateCondition=[],conditions=[]))
            for p,nm,fid in ((ps[0],'It joins the lots used',K['U']),(ps[1],'It joins the lots made',K['K'])):
                a=g.add(p,ACTION,nm,action='2',ws=UB); g.set(a,{'appId':UB,'appType':1,'actionId':'2','selectNodeId':n,'executeType':0,'fields':[{'fieldId':fid,'type':29,'enumDefault':2,'addType':1,'nodeAppType':1,'nodeAppId':SML,'nodeId':gs,'sureNodeId':gs,'nodeName':gn,'nodeTypeId':0,'nodeActionId':'','fieldValueId':LL,'fieldValueName':'Lot/Serial Number','fieldValueType':'29'}]})
            g.show(); r=_wf.publish(s,U,True); print('sub',r.get('isPublish'),r.get('processWarnings'))
        f.set(x,lambda d:d.update(subProcessId=F['ubsub'],fields=[{'fieldId':'order','type':2,'enumDefault':0,'fieldValue':f'${st}-rowid$'},{'fieldId':'side','type':2,'enumDefault':0,'fieldValue':side}])); return x
    a=lines(last,'The lots taken apart',"Make the product's transfer (Draft)"); b=each(a,'Each of them is named as used',a,'used')
    c=lines(b,'The lots that came back',"Make the components' transfer (Draft)"); d=each(c,'Each of them is named as made',c,'made')
    for r in f.rows[-16:]: print('  '*r['depth']+r['name'],r['type_name'])
    if 'publish' in sys.argv: f.publish(['The lots taken apart','Each of them is named as used','The lots that came back','Each of them is named as made'],'The lots taken apart and the lots that came back are named on the unbuild order before it is done')
    else: f.drop()
except Exception as e: print('ERROR',type(e).__name__,e); f.drop(); raise
