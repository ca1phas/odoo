from fixlib import *
from fixlib import _wf
import r5_new as N; N.LANE='mrp2'
from r5_new import cond,ref,mk,search,branch,finish,newflow
part=sys.argv[1]
M=ws_id('Manufacturing Orders'); L=ws_id('BoM Lines'); B=ws_id('Bills of Materials'); SUBF='6b2b28c6ffa867db91e366e1'
FLAG='6b2e442bee32e0febcf5368d'; ST='6b200bba6833155b66a63a39'; BM='6b200bba6833155b66a63a3c'; DR={'key':'4dfdd124-39de-4fa5-b94b-d7c1090db781','value':'Draft'}; CO={'key':'49a2402f-930c-4ab4-a601-ac0ef8e7f391','value':'Confirmed'}
KEY=[c for c in Sheet('Manufacturing Orders').controls if c['controlName']=='Components Are For'][0]['controlId']
def bell(f,after,name,text):
    n=f.add(after,CC,name); f.set(n,{'appType':1,'sendContent':text,'showTitle':True,'accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleTypeId':0,'roleName':'Initiator','avatar':'','count':0,'controlType':26,'flowNodeType':100,'appType':100}]}); return n
if part=='sub':
    f=Flow(SUBF,'MRP-B16','mrp2')
    try:
        def ch(d):
            c=d['filters'][0]['conditions']; assert len(c)==1 and len(c[0])==2
            g=copy.deepcopy(c[0]); g[1]['conditionValues'][0]['value']=dict(CO); x=copy.deepcopy(g[0]); x.update(cond(x['nodeId'],7,KEY,'Components Are For',2,'1',[{'value':'bill changed'}],'406')); g.append(x); c.append(g)
        f.set('The order, while it is a draft',ch)
        def nt(d): d['fields'].append({'fieldId':FLAG,'type':36,'fieldValue':'0'})
        f.set('The order notes what its components are for',nt)
        d=f.d('The order, while it is a draft'); print(json.dumps([[ (y['filedValue'],y['conditionId'],[v.get('value') or v.get('controlId') for v in y['conditionValues']]) for y in g] for g in d['filters'][0]['conditions']],ensure_ascii=False))
        d=f.d('The order notes what its components are for'); print([(x['fieldId'][-4:],x.get('fieldValue'),x.get('isClear')) for x in d['fields']])
        f.diff(quiet=True); f.publish(['The order, while it is a draft','The order notes what its components are for'],'a confirmed order whose bill has changed can take its components again; the mark Outdated BoM goes off')
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
if part=='btn':
    W=open('m3_b16.id').read(); lock(W,'MRP-B16','mrp2'); f=mk(W,'MRP-B16'); assert len(f.nodes)==1; st=next(iter(f.nodes))
    try:
        q=f.add(st,SEARCH,'The order, while its bill can be taken over',action='406',ws=M)
        base=lambda s_:[cond(q,7,'rowid','Record ID',2,'1',[{**ref(st,0,'rowid','Record ID'),'appType':8}],'406'),cond(q,7,ST,'State',11,'9',[{'value':s_}],'406')]
        f.set(q,{'appId':M,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[base(DR),base(CO)]}]})
        p=branch(f,q,'Can it still change?','Yes',[[cond(q,7,'rowid','Record ID',2,'7',(),'406')]],'No')
        a=f.add(p[0],ACTION,'Its components are to be taken from the bill again',action='2',ws=M)
        f.set(a,{'appId':M,'appType':1,'actionId':'2','selectNodeId':q,'executeType':0,'fields':[{'fieldId':KEY,'type':2,'fieldValue':'bill changed'}]})
        u=f.add(a,SUB,'Its components are worked out',ws=M); f.set(u,{'appId':M,'appType':1,'selectNodeId':q,'executeType':2,'nextExecute':True,'subProcessId':SUBF}); d=f.d(u); print('sub',d.get('subProcessId'),d.get('selectNodeId')==q)
        bell(f,p[1],'Not possible','The bill of material was not taken over: the order is being made, finished or cancelled already.')
        _wf.update_process(s,W,name='Manufacturing - Update BoM',explain='An order whose bill of material has changed takes the components and quantities of the bill as it is now. The transfer of a confirmed order follows.')
        f._read(); finish(f,'the button Update BoM')
    except BaseException as e: print('ERR',repr(e)); raise
if part=='marks':
    BL='6b200b8a050e3b2a11d0d37e'; ids=[]
    for name,desc,ws,trig,flds,src,sname in (
      ('Manufacturing - Open orders are told that a line of their bill has changed','When a component of a bill of materials is added or changed, the draft and confirmed manufacturing orders made by that bill are marked Outdated BoM.',L,'2',['6b200b8a050e3b2a11d0d377','6b200b8a050e3b2a11d0d37a','6b200b8a050e3b2a11d0d37b'],BL,'A component of a bill is added or changed'),
      ('Manufacturing - Open orders are told that a line of their bill was taken out','When a component is taken out of a bill of materials, the draft and confirmed manufacturing orders made by that bill are marked Outdated BoM.',L,'3',[],BL,'A component is taken out of a bill'),
      ('Manufacturing - Open orders are told that their bill is for another quantity','When the quantity or unit of a bill of materials changes, the draft and confirmed manufacturing orders made by that bill are marked Outdated BoM.',B,'4',['6b200b777b41a95eb722be22','6b200b777b41a95eb722be23'],'rowid','The quantity of a bill changes')):
        f=newflow(name,desc,'MRP-B16',lambda st:dict(name=sname,appId=ws,triggerId=trig,assignFieldIds=flds,operateCondition=[] if src=='rowid' else [[cond(st,0,BL,'Bill of Materials',29,'31',(),'',1)]]),sname)
        g=f.add(f.st,MANY,'Its open orders',action='400',ws=M)
        base=lambda s_:[cond(g,13,BM,'Bill of Material',29,'33',[ref(f.st,0,src,'Bill of Materials' if src!='rowid' else 'Record ID')],'400',1),cond(g,13,ST,'State',11,'9',[{'value':s_}],'400'),cond(g,13,FLAG,'Outdated BoM',36,'30',(),'400')]
        f.set(g,{'appId':M,'appType':1,'actionId':'400','execute':False,'filters':[{'spliceType':1,'conditions':[base(DR),base(CO)]}]})
        a=f.add(g,ACTION,'Their bill has changed',action='2',ws=M); f.set(a,{'appId':M,'appType':1,'actionId':'2','selectNodeId':g,'executeType':0,'fields':[{'fieldId':FLAG,'type':36,'fieldValue':'1'}]})
        f._read(); finish(f,'marks open orders whose bill has changed'); ids.append(f.wid)
    open('m3_b16m.id','w').write(','.join(ids)); print(ids)
