import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn,_wf,_clean
w=open('purchase-work/b5m.id').read(); RR=ws_id('Reordering Rules')
R=_fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']; st=[r for r in R if r['type']==0][0]; q=[r for r in R if r['type']==7][0]
D=lambda r:(lambda d:_clean(d.get('data',d)))(_fn.get_node_detail(s,w,r['id'],r['type']))
d=D(st); a=copy.deepcopy([c for c in D(q)['filters'][0]['conditions'][0] if c['filedValue']=='Active'][0]); a.update(nodeId=st['id'],nodeName=st['name'],nodeType=0,actionId='')
if not any(c['filedValue']=='Active' for c in d['operateCondition'][0]): d['operateCondition'][0].append(a)
_fn.save_node(s,w,st['id'],0,{'appId':RR,'appType':1,'triggerId':'4','assignFieldIds':d['assignFieldIds'],'operateCondition':d['operateCondition'],'returns':[]},name=st['name'])
print([(c['filedValue'],c['conditionId']) for c in D(st)['operateCondition'][0]])
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-200:])
p=_wf.publish(s,w,True); print('publish',(p or {}).get('isPublish')); print(wf_info(w))
change_log(kind='new workflow',id=w,name=wf_info(w)['name'],finding='WMSB-B5',lane='purchase',what='an active rule whose location is changed to one that has an active rule for the same product is archived, and whoever changed it is told',before='did not exist: switch it off to go back')
