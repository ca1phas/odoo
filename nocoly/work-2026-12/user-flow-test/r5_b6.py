from r5_new import *
from fixlib import _ws
import time
T=ws_id('Tasks'); MS=ws_id('Milestones'); w=Sheet('Tasks','PRJ-B6',LANE); N='Milestone of its sub-tasks (Service)'
M=w.c('Milestone'); mid=M['controlId']; PAR=w.c('Parent Task')['controlId']; PJ=w.c('Project')['controlId']; ST=w.c('State'); ARC=w.c('Archived')['controlId']
K={o['value']:o['key'] for o in ST['options']}
if not [c for c in w.controls if c['controlName']==N]:
    x=copy.deepcopy(M)
    for k in('sourceControl','sourceControlId'): x.pop(k,None)
    x.update(controlName=N,alias='x_subtask_milestone',fieldPermission='011',required=False,desc='',hint='',row=9999,col=0,size=6,sourceControlId=''); x['advancedSetting']={'showtype':'3','bidirectional':'0','allowlink':'1','searchrange':'0','sorttype':'zh'}
    n0=len(Sheet('Milestones').controls); w.add([x],'the milestone that a task gave its sub-tasks last'); print('Milestones fields',n0,len(Sheet('Milestones').controls)); time.sleep(20)
c=w.c(N); NT=c['controlId']; print(NT,c['type'],c['dataSource'],c.get('sourceControlId'),c['fieldPermission'],c['advancedSetting'])
def two(f,after,name,yes,yc,no): return branch(f,after,name,yes,yc,no)
rel=lambda src,styp,act,sname: {'fieldId':None,'type':29,'enumDefault':1,'fieldValueType':29,'nodeAppType':1,'nodeAppId':T,'nodeId':src,'sureNodeId':src,'fieldValueId':None,'nodeName':sname,'fieldValueName':'','nodeTypeId':styp,'nodeActionId':act}
clr=lambda fid:{'fieldId':fid,'type':29,'enumDefault':1,'fieldValueType':29,'isClear':True}
def upd(f,after,name,fields,sel):
    u=f.add(after,ACTION,name,action='2',ws=T); f.set(u,{'appId':T,'appType':1,'actionId':'2','selectNodeId':sel,'executeType':0,'fields':fields}); return u
# ---- P: a sub-task takes the milestone of its main task
p=newflow('Project - A sub-task takes the milestone of its main task','A new sub-task without a milestone takes the one of its main task. Also called for each sub-task when the milestone of the main task changes.','PRJ-B6',
 lambda st:{'appId':T,'triggerId':'1','assignFieldIds':[],'operateCondition':[[cond(st,0,PAR,'Parent Task',29,'31',enum=1)]]},'A sub-task is made')
s0=p.st; mt=search(p,s0,'Its main task',T,[('rowid','Record ID',2,'1',[ref(s0,0,PAR,'Parent Task')])])
own=lambda cid,vals=(): cond(s0,0,mid,'Milestone',29,cid,vals,enum=1)
mm=lambda cid: cond(mt,7,mid,'Milestone',29,cid,action='406',enum=1)
nt=cond(mt,7,NT,N,29,'31',action='406',enum=1); same=own('33',[ref(mt,7,NT,N,'406')])
pj=lambda cid,v=(): cond(s0,0,PJ,'Project',29,cid,v,enum=1)
a=two(p,mt,'Does it take the milestone of the main task?','Yes: it has none, or the one the main task had',[[own('32'),mm('31'),pj('33',[ref(mt,7,PJ,'Project','406')])],[own('32'),mm('31'),pj('32')],[same,nt,mm('31')]],'No')
v=rel(mt,7,'406','Its main task'); v.update(fieldId=mid,fieldValueId=mid,fieldValueName='Milestone'); u1=upd(p,a[0],"It takes the main task's milestone",[v],s0)
b=two(p,a[1],'Has the main task no milestone any more?','Yes, and it had the same one',[[same,nt,mm('32')]],'Its own milestone stays')
u2=upd(p,b[0],'It has no milestone any more',[clr(mid)],s0)
finish(p,'a sub-task takes the milestone of its main task')
# ---- X: the milestone of a task changes
f=newflow('Project - The milestone of a task goes to its sub-tasks','When a task gets another milestone, its open sub-tasks that have none, or that had the same one, get it too.','PRJ-B6',
 lambda st:{'appId':T,'triggerId':'2','assignFieldIds':[mid],'operateCondition':[[cond(st,0,mid,'Milestone',29,'31',enum=1)],[cond(st,0,NT,N,29,'31',enum=1)]]},'A task gets a milestone, or another one, or none')
st=f.st; l=f.add(st,MANY,'Its open sub-tasks',action='400',ws=T)
val=lambda x:{'value':{'key':K[x],'value':x}}
cs=[cond(l,13,PAR,'Parent Task',29,'33',[ref(st,0,'rowid','Record ID')],action='400',enum=1),cond(l,13,ST['controlId'],'State',11,'2',[val('Done'),val('Cancelled')],action='400'),cond(l,13,ARC,'Archived',36,'30',action='400')]
f.set(l,{'appId':T,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[cs]}],'executeType':2})
g=f.add(l,SUB,'Each takes it',ws=T); f.set(g,{'appId':T,'appType':1,'selectNodeId':l,'executeType':2,'subProcessId':p.wid,'subProcessName':'Project - A sub-task takes the milestone of its main task','nextExecute':True,'executeAllCount':50000})
q=two(f,g,'Has the task a milestone now?','Yes',[[cond(st,0,mid,'Milestone',29,'31',enum=1)]],'No')
v2=rel(st,0,'','A task gets a milestone, or another one, or none'); v2.update(fieldId=NT,fieldValueId=mid,fieldValueName='Milestone')
upd(f,q[0],'Note the milestone',[v2],st); upd(f,q[1],'Note that there is none',[clr(NT)],st)
print('X',f.wid,'P',p.wid); finish(f,'the milestone of a task goes to its open sub-tasks')
