import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); have={c['controlName'] for c in sh.controls}
V=[('TEST v1',15,{'showformat':'DD/MM/YYYY','showtype':'3'}),('TEST v2',15,{'showformat':'3','showtype':'3'}),('TEST v3',15,{'showformat':'DD/MM/YYYY#EN#','showtype':''}),('TEST v4',15,{'showformat':'dd/MM/yyyy','showtype':'3'}),
   ('TEST v5',16,{'showformat':'DD/MM/YYYY hh:mm:ss A#EN#','showtype':'6'}),('TEST v6',16,{'showformat':'DD/MM/YYYY hh:mm:ss A','showtype':'1'}),('TEST v7',16,{'showformat':'DD/MM/YYYY','showtype':'6','hour12':'1'}),('TEST v8',16,{'showformat':'0','showtype':'6','hour12':'1'}),('TEST v9',16,{'showformat':'3','showtype':'6','hour12':'1'}),('TEST va',16,{'showformat':'DD/MM/YYYY','showtype':'1','hour12':'1'})]
L=[{'controlName':n,'type':t,'size':6,'fieldPermission':'111','advancedSetting':a} for n,t,a in V if n not in have]
if L: sh.add(L,'trial of the English date format, on the test worksheet only')
i={c['controlName']:c['controlId'] for c in sh.controls}; names=['TEST date old','TEST date new','TEST time old','TEST time new']+[n for n,_,_ in V]
wid=json.load(open('../dates/flow.json')); rows={x['type']:x['id'] for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes'] if x['type'] in(0,6,14)}; start,upd,code=rows[0],rows[6],rows[14]
_fn.save_node(s,wid,code,14,{'actionId':'102','code':'output = {r: JSON.stringify(input)};','inputDatas':[{'name':n.replace('TEST ','').replace(' ','_'),'value':f'${start}-{i[n]}$'} for n in names],'version':''},name='What the code step gets')
d=_fn.get_node_detail(s,wid,code,14); d=d.get('data',d); _fn.test_code(s,wid,code,d['code'],[{'name':x['name'],'value':'x','type':x.get('type')} for x in d['inputDatas']],action_id='102')
p=_wf.publish(s,wid,True); print('published',(p or {}).get('isPublish'))
def cell(n,v): c=sh.c(n); return {'controlId':c['controlId'],'type':c['type'],'value':v,'controlName':c['controlName']}
v='2026-02-03 18:30:15'
r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':W,'appId':APP,'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','receiveControls':[cell('Name','TEST DATES '+v)]+[cell(n,v[:10] if sh.c(n)['type']==15 else v) for n in names]}); d=r.get('data',r); d=d.get('data',d); json.dump(d['rowid'],open('../dates/row.json','w')); print(d['rowid'])
