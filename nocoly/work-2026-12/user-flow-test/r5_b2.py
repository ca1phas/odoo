from r5_new import *
PR=ws_id('Projects'); AA=ws_id('Analytic Accounts'); NAME='6b201ca7050e3b2a11d0d7aa'; ACC='6b201ca7050e3b2a11d0d7b3'; ACT='6b201ca7050e3b2a11d0d7b5'
f=newflow('Project - The analytic account of a renamed project is renamed','When the name of a project changes, its analytic account takes the new name, unless another project uses the same account.','PRJ-B2',
 lambda st:{'appId':PR,'triggerId':'4','assignFieldIds':[NAME],'operateCondition':[[cond(st,0,ACC,'Analytic Account',29,'31',enum=1)]]},'A project with an analytic account gets another name')
st=f.st
o=search(f,st,'Another project with the same account',PR,[(ACC,'Analytic Account',29,'33',[ref(st,0,ACC,'Analytic Account')]),('rowid','Record ID',2,'2',[ref(st,0,'rowid','Record ID')]),(ACT,'Active',36,'29')])
p=branch(f,o,'Does another project use the account?','No, only this one',[[cond(o,7,'rowid','Record ID',2,'8',action='406')]],'Yes: its name stays')
a=search(f,p[0],'Its analytic account',AA,[('rowid','Record ID',2,'1',[ref(st,0,ACC,'Analytic Account')])])
u=f.add(a,ACTION,"The account takes the project's name",action='2',ws=AA)
f.set(u,{'appId':AA,'appType':1,'actionId':'2','selectNodeId':a,'executeType':0,'fields':[{'fieldId':'6b200946050e3b2a11d0d2c2','type':2,'enumDefault':0,'fieldValue':f'${st}-{NAME}$'}]})
finish(f,'a renamed project renames its analytic account')
