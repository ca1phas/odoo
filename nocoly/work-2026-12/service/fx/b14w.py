from fixlib import *
from fixlib import _ws,_fn,_wf
import sys
P='6b2de574ffa867db913de9cb'; al=ws_id('Analytic Lines'); BO='6b2b297a60452c88e55605c3'
def nodes(): return _fn.summarize_flow_nodes(_fn.get_nodes(s,P),P)['nodes']
def show():
    for n in nodes(): print(n['name'],n['type'],n['id'])
show()
T='6b2de574ffa867db913de9cc'
if len([n for n in nodes() if n['type']<100 and n['type']!=13])==1:
    print(str(_fn.add_node(s,P,1,T,name='Is it still not billed?',app_id=''))[:300]); show()
ns=nodes(); paths=[n for n in ns if n['type']==2]
yes,no=paths[0],paths[1]
cond=[[{"nodeId":T,"nodeName":"Button Trigger","nodeType":0,"appType":8,"actionId":"","filedId":BO,"filedValue":"Billed On","sourceType":0,"filedTypeId":29,"enumDefault":1,"conditionId":"32","value":None,"conditionValues":[]}]]
_fn.save_node(s,P,yes['id'],2,{'operateCondition':cond},name='Yes'); _fn.update_node_name(s,P,yes['id'],'Yes'); _fn.update_node_name(s,P,no['id'],'No: they are billed')
br=[n for n in ns if n['type']==1][0]; _fn.update_node_name(s,P,br['id'],'Are they still not billed?')
if not [n for n in ns if n['type']==6]: _fn.add_node(s,P,6,yes['id'],name='Delete the hours',action_id='3',app_id=al)
a=[n for n in nodes() if n['type']==6][0]
_fn.save_node(s,P,a['id'],6,{'appId':al,'appType':8,'selectNodeId':T,'actionId':'3'},name='Delete the hours')
show()
print(json.dumps(_fn.get_node_detail(s,P,yes['id'],2).get('conditions'))[:400]); d=_fn.get_node_detail(s,P,a['id'],6); print(d['actionId'],d['selectNodeId'],d.get('selectNodeObj',{}).get('nodeName'),d['appId']); print([n.get('nextId') for n in nodes()], str(_fn.get_nodes(s,P))[:50])
print(_wf.publish(s,P,True)); i=wf_info(P); print(i)
change_log(kind='workflow',id=P,name='Delete Hours',finding='PRJ-B14',lane='service',what='new workflow of the button Delete Hours: deletes the hours when Billed On is empty',before='',after=i['version'])
