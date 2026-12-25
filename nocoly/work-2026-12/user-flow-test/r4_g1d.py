from crmnew import *
from fixlib import _ws,_wf
T=Sheet('Mediums'); tb={b['name']:b for b in T.buttons()}; TA=[c for c in T.controls if c['controlName']=='Active'][0]['controlId']; LD=ws_id('Leads'); lw=Sheet('Leads'); SF=lw.c('Stage')['controlId']; ST=lw.c('Status'); so={o['value']:o['key'] for o in ST['options']}
import sys
for wn in sys.argv[1:]:
    W=Sheet(wn,'CRM-G1','crm'); A=W.c('Active')['controlId']; W._backup('buttons',W.buttons())
    for bn in ('Archive','Unarchive'):
        if not any(b['name']==bn for b in W.buttons()):
            d=json.loads(json.dumps({k:v for k,v in tb[bn].items() if k not in('btnId','updateTime','updateAccountId')}).replace(TA,A)); d.update(worksheetId=W.id,workflowId=''); _ws.save_button(s,W.id,d,app_id=APP)
            change_log(kind='button',id=W.button(bn)['btnId'],name=f'{wn}: {bn}',finding='CRM-G1',lane='crm',what='new button',before='')
        bid=W.button(bn)['btnId']; p=_ws.get_process_by_trigger_id(s,W.id,bid); p=p.get('data',p) if isinstance(p,dict) else p; p=p[0] if isinstance(p,list) else p; wid=p['id']; print(wn,bn,bid,wid)
        lock(wid,'CRM-G1','crm'); f=mk(wid,'CRM-G1'); st=next(i for i,x in f.nodes.items() if x['type']==START)
        if len(f.nodes)>1: print('  has steps'); unlock(wid); continue
        after=st
        if wn=='Stages' and bn=='Archive':
            n=f.add(st,SEARCH,'An opportunity in this stage',action='406',ws=LD)
            c=cond(n,7,ST['controlId'],'Status',9,'1',[{'value':{'key':so[k],'value':k}} for k in('Open','Won','Lost')],'406')
            f.set(n,{'appId':LD,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,7,SF,'Stage',29,'33',[ref(st,0,'rowid','Record ID')],'406',1),c]]}]})
            b=f.add(n,BRANCH,'Is the stage empty?',extra={'gatewayType':2}); i=[r['id'] for r in f.rows].index(b); ps=[r['id'] for r in f.rows[i:] if r['type']==PATH][:2]
            y=[[cond(n,7,'rowid','Record ID',2,'8',(),'406')]]
            f.set(ps[0],lambda d:d.update(name='Yes',operateCondition=y,conditions=y)); f.set(ps[1],lambda d:d.update(name='No',operateCondition=[],conditions=[]))
            m=f.add(ps[1],CC,'The stage is still used',{'appType':1,'sendContent':'This stage still has opportunities, so it was not archived. Move them to another stage first, the lost ones too.','accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleName':'Initiator','roleTypeId':0,'controlType':26,'flowNodeType':100,'appType':100}],'showTitle':True}); after=ps[0]
        u=f.add(after,ACTION,f'{bn} it',action='2',ws=W.id)
        f.set(u,{'appId':W.id,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[{'fieldId':A,'type':36,'enumDefault':0,'fieldValue':'0' if bn=='Archive' else '1'}]})
        f.show(); r=_wf.publish(s,wid,True); print('  published',r.get('isPublish'),r.get('processWarnings'),r.get('errorNodeIds')); unlock(wid)
        change_log(kind='new workflow',id=wid,name=f'{wn}: {bn}',finding='CRM-G1',lane='crm',what='the workflow of the new button',before='')
