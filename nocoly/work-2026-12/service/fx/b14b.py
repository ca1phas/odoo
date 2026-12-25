from fixlib import *
from fixlib import _ws
al=ws_id('Analytic Lines'); w=Sheet('Analytic Lines','PRJ-B14','service'); b=w.button('Delete Hours'); w._backup('button',b)
print({k:v for k,v in b.items() if k not in('filters',)})
for f in b["filters"][1]["groupFilters"]: f["values"]=["user-self"]
b["advancedSetting"]={**b["advancedSetting"],"detailviews":json.dumps(b["displayViews"]),"listviews":json.dumps(b["displayViews"])}
b['status']=1; b['addRelationControlId']=b.pop('addRelationControl','') or ''
p=_ws.get_process_by_trigger_id(s,al,b['btnId']); p=p if isinstance(p,list) else p.get('data',p); print('wf still',p[0]['id'])
_ws.save_button(s,al,{**b,'appId':APP,'workflowType':1},btn_id=b['btnId'],app_id=APP)
n=w.button('Delete Hours'); print(n['status'],n['isAllView'],n['displayViews'],[f['values'] for f in n['filters'][1]['groupFilters']])
i=0
for v in ('6b201e10050e3b2a11d0d89e','6b201e11a62994a5e39a47eb','6b20095c6833155b66a6399c'):
    x=_ws.get_buttons(s,al,view_id=v,app_id=APP); x=x if isinstance(x,list) else x.get('data'); print(v,[y['name'] for y in x])
