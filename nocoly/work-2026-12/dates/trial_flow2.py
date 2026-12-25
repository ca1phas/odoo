import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); i={c['controlName']:c['controlId'] for c in sh.controls}; names=['TEST date old','TEST date new','TEST time old','TEST time new']
wid=json.load(open('../dates/flow.json')); rows={x['type']:x['id'] for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes'] if x['type'] in(0,6,14)}; start,upd,code=rows[0],rows[6],rows[14]
d=_fn.get_node_detail(s,wid,code,14); d=d.get('data',d); print('stored code',d['code'][:60])
r=_fn.test_code(s,wid,code,d['code'],[{'name':x['name'],'value':'x','type':x.get('type')} for x in d['inputDatas']],action_id='102'); print('test',json.dumps(r,ensure_ascii=False)[:400])
d=_fn.get_node_detail(s,wid,code,14); d=d.get('data',d); print('results',[(c['controlId'],c['controlName'],c['type']) for c in d.get('controls') or []])
res=[c['controlId'] for c in d.get('controls') or []]
t=' | '.join(f'${start}-{i[n]}$' for n in names)
fld={'fieldId':i['TEST out'],'type':2,'enumDefault':1,'fieldValue':f'code: ${code}-{res[0] if res else "r"}$\ntext: {t}','fieldValueId':'','nodeId':'','nodeName':'','fieldValueName':'','isClear':False}
_fn.save_node(s,wid,upd,6,{'actionId':'2','appId':W,'appType':1,'selectNodeId':start,'fields':[fld]},name='Write it down')
d=_fn.get_node_detail(s,wid,upd,6); d=d.get('data',d); print('update',d.get('selectNodeId'),[(f['fieldId'],f['fieldValue']) for f in d.get('fields') or [] if f.get('fieldValue')])
p=_wf.publish(s,wid,True); print('published',(p or {}).get('isPublish'),json.dumps(p,ensure_ascii=False)[:300])
