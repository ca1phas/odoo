from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); U=F['turn']; X=F['trial']
r=_wf.publish(s,U,True); print('turn',r.get('isPublish'),r.get('processWarnings')); print(wf_info(U))
f=mk(X); st=next(i for i,r in f.nodes.items() if r['type']==0)
f.set(F['x'],lambda d:d.update(subProcessId=U,fields=[{'fieldId':'run','type':2,'enumDefault':0,'fieldValue':f'${SYS}-instanceId$'}]))
c={"controlId":"","controlName":"n","desc":"","type":2,"options":[],"required":False,"enumDefault":0,"enumDefault2":0,"fieldPermission":"1","dot":0,"alias":"","workflowDefaultValue":"","hide":False,"attribute":0,"sourceControlType":0,"unit":"","processVariableType":1,"originalType":0}
r=s.workflow_call('flowNode/saveNode',{'processId':X,'nodeId':st,'flowNodeType':0,'name':'PBP','appType':17,'appId':X,'controls':[c]}); print(str(r)[:200])
d=_fn.get_node_detail(s,X,st,0); print(json.dumps(d.get('data',d),ensure_ascii=False)[:500])
r=_wf.publish(s,X,True); print('trial',r.get('isPublish'),r.get('processWarnings'),r.get('errorNodeIds')); print(wf_info(X))
