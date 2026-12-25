from g7_lib import *
from fixlib import _fn,_wf
R=rows(W); I={r['name']:r['id'] for r in R}; c=I['Which one stays']; CA=f'{W}_{c}'; gw=I['May they be merged?']; paths=[r['id'] for r in R if r['type']==2]
if 'How many were selected' in I: _fn.delete_node(s,W,I['How many were selected'])
if 'The ones that go' in I: _fn.delete_node(s,W,I['The ones that go'])
def path(w,i,name,conds):
    d=det(w,i,2); d.update(name=name,operateCondition=conds,conditions=conds); _fn.save_node(s,w,i,2,{k:v for k,v in d.items() if k!='name'},name=name)
    try: _fn.update_node_name(s,w,i,name)
    except Exception as e: print(e)
def tcond(node,ctrl,cid,vals,nt,act,appType,ty=2,name='x'): return {'nodeId':node,'nodeName':name,'nodeType':nt,'appType':appType,'actionId':act,'filedId':ctrl,'filedValue':ctrl,'filedTypeId':ty,'enumDefault':0,'conditionId':cid,'conditionValues':vals}
path(W,paths[0],'Yes',[[tcond(c,'go','1',[{'value':'1'}],14,'102',12,name='Which one stays')]])
path(W,paths[1],'No',[])
k=add(W,paths[0],7,'The one that stays',{'appId':L,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond('',7,'406','rowid','1',[ref(c,'Which one stays','keep','keep',14,12,'102')],'The one that stays')]]}]},action='406',ws=L)
d=det(W,k,7); d['filters'][0]['conditions'][0][0]['nodeId']=k; save(W,k,7,'The one that stays',d)
def tx(f,r): c0=F[fid(f)]; return {'fieldId':c0['controlId'],'type':c0['type'],'enumDefault':c0.get('enumDefault',0),'fieldValue':f'${c}-{r}$'}
def nx(f,r): c0=F[fid(f)]; return {'fieldId':c0['controlId'],'type':c0['type'],'enumDefault':c0.get('enumDefault',0),'fieldValue':'','nodeAppType':12,'nodeAppId':CA,'nodeId':c,'sureNodeId':c,'nodeName':'Which one stays','nodeTypeId':14,'nodeActionId':'102','fieldValueId':r,'fieldValueName':r,'fieldValueType':2}
u=add(W,k,6,'It takes what it lacks',{'appId':L,'appType':1,'actionId':'2','selectNodeId':k,'executeType':0,'fields':[tx('6ab0a634e43d174ab37530b2','notes'),nx('Expected Revenue','revenue'),nx('Priority','priority'),tx('Email','email'),nx('Phone','phone'),tx('Company Name','company'),tx('Contact Name','contact'),tx('Referred By','referred')]},action='2',ws=L)
g=add(W,u,13,'The ones that go',{'appId':CA,'appType':12,'selectNodeId':c,'actionId':'404','fields':[{'fieldId':'rest','notEmptyActionField':True}],'numberFieldValue':{},'execute':True},action='404',ws=CA,app_type=12)
p=add(W,g,16,'Each goes with what it has',app_type=12)
save(W,p,16,'Each goes with what it has',{'appId':CA,'appType':12,'selectNodeId':g,'executeType':2,'subProcessId':'','subProcessName':'CRM Sub - Merge an opportunity into another','nextExecute':True,'fields':[]})
d=det(W,p,16); d.pop('processList',None); print(json.dumps(d)[:700])
n=add(W,gw,27,'Merge opportunities',{'appType':1,'sendContent':f'${c}-say$','accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleName':'Initiator','roleTypeId':0,'controlType':26,'flowNodeType':100,'appType':100}],'showTitle':True})
for r in rows(W): print('  '*r['depth'],r['name'],r['id'],r['type'])
print([(x['fieldId'][-4:],x.get('fieldValue'),x.get('fieldValueId')) for x in det(W,u,6)['fields']])
print(json.dumps(det(W,paths[0],2).get('conditions'))[:400])
