from crmnew import *
LD,AC='6aad111de43d174ab374fb5f',ws_id('Activities'); ACT='6ab22c76e54d2a34fa4e9d11'; ST='6ab0cfb1e54d2a34fa4e8288'
SCH={'value':{'key':'e57ab284-3be1-44a3-b670-c07a92dabfb4','value':'Scheduled'}}
f=newflow('CRM - The planned activities of a deleted opportunity are cancelled','When an opportunity is deleted, the activities that were still planned for it are cancelled, so that nobody keeps a reminder for it.','CRM-B4',
 {'name':'An opportunity is deleted','appId':LD,'triggerId':'3','assignFieldIds':[],'operateCondition':[]})
st=f.st
m=f.add(st,MANY,'Its planned activities',action='401',ws=AC)
f.set(m,{'appId':AC,'appType':1,'actionId':'401','selectNodeId':st,'fields':[{'fieldId':ACT,'type':0,'notEmptyActionField':True}],'executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(m,13,ST,'Status',11,'9',[SCH],'401')]]}]})
u=f.add(m,ACTION,'They are cancelled',action='2',ws=AC)
f.set(u,{'appId':AC,'appType':1,'actionId':'2','selectNodeId':m,'fields':[{'fieldId':ST,'type':11,'fieldValue':'69a7d155-0785-4aab-96c0-2f5278baef4e'}]})
f.show(); print(f.check()[1][:400])
f.publish(['An opportunity is deleted','Its planned','They are'],'new workflow',enable=True)
