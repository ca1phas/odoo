from fixlib import *
from fixlib import _ws
L=('SVC-G2','wms'); RV='6b2e2901ee32e0febcf52246'
t=Sheet('Transfer',*L)
if not [b for b in t.buttons() if b['name']=='Create Repair']:
    had={b['btnId'] for b in t.buttons()}
    b=copy.deepcopy(t.button('Scrap')); f=copy.deepcopy(t.button('Allocation')['filters'])
    f[0]['values']=['b32aec67-c27f-4170-9d65-e1c8a5e8228d']; f[1]['values']=['6b909437-554e-4490-8b79-f6f936c9ce72']
    for k in ('btnId','updateTime','status','iconUrl','addRelationControl'): b.pop(k,None)
    b.update(name='Create Repair',sureName='Create Repair',desc='Start a repair of goods that came in with this transfer.',filters=f,showType=2,workflowType=2,addRelationControl=RV,addRelationControlId=RV,appId=APP)
    r=_ws.save_button(s,t.id,b,app_id=APP); print(json.dumps(r)[:300])
    new=[x for x in t.buttons() if x['btnId'] not in had]
    change_log(kind='button',id=new[0]['btnId'] if new else '?',name='Create Repair',finding=L[0],lane=L[1],what='new button on Transfer: opens a new repair with the transfer filled in',before='')
b=t.button('Create Repair'); print(json.dumps({k:v for k,v in b.items() if v not in (None,'',[],{},False)},ensure_ascii=False)[:1500])
