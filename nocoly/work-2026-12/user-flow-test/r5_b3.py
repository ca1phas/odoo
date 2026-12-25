from r5_new import *
T=ws_id('Tasks'); w=Sheet('Tasks','PRJ-B3',LANE); N='Approval noted (Service)'
S=w.c('State'); K={o['value']:o['key'] for o in S['options']}; STG=w.c('Stage')['controlId']
if not [c for c in w.controls if c['controlName']==N]:
    x=copy.deepcopy(S); x.update(controlName=N,alias='x_state_noted',fieldPermission='011',required=False,desc='',hint='',default='',attribute=0,row=9999,col=0,size=6); x['advancedSetting']={k:v for k,v in x['advancedSetting'].items() if k in('showtype','sorttype')}
    w.add([x],'the approval that a task had before its last change')
M=w.c(N)['controlId']; mk_={o['value']:o['key'] for o in w.c(N)['options']}; print(M,mk_==K)
def is_(node,fid,name,vals,cid): return cond(node,0,fid,name,11,cid,[{'value':{'key':K[v],'value':v}} for v in vals])
f=newflow('Project - A new stage takes back the approval of a task','When a task that is approved, or for which changes are requested, goes to another stage, its state is In Progress again. A state chosen together with the new stage stays.','PRJ-B3',
 lambda st:{'appId':T,'triggerId':'4','assignFieldIds':[STG,S['controlId']],'operateCondition':[[is_(st,S['controlId'],'State',['Approved','Changes Requested'],'1')],[is_(st,M,N,['Approved','Changes Requested'],'1')]]},'The stage or the state of a task changes')
st=f.st
p=branch(f,st,'Was this approval given before the change?','Yes: the stage is new',[[is_(st,S['controlId'],'State',[v],'9'),is_(st,M,N,[v],'9')] for v in('Approved','Changes Requested')],'No: the state is new')
val=lambda fid,v:{'fieldId':fid,'type':11,'enumDefault':0,'fieldValue':v}
u=f.add(p[0],ACTION,'It is in progress again',action='2',ws=T)
f.set(u,{'appId':T,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[val(S['controlId'],K['In Progress']),val(M,K['In Progress'])]})
o=f.add(p[1],ACTION,'Note the state',action='2',ws=T)
f.set(o,{'appId':T,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[{'fieldId':M,'type':11,'enumDefault':0,'fieldValueType':11,'nodeAppType':1,'nodeAppId':T,'nodeId':st,'sureNodeId':st,'fieldValueId':S['controlId'],'nodeName':'The stage or the state of a task changes','fieldValueName':'State','nodeTypeId':0}]})
finish(f,'a new stage puts an approved task back to In Progress')
