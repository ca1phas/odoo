import sys,base64; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); i={c['controlName']:c['controlId'] for c in sh.controls}; names=['TEST date old','TEST date new','TEST time old','TEST time new']
p='../dates/flow.json'
if os.path.exists(p): wid=json.load(open(p))
else:
    r=_wf.create_process(s,name='TEST DATES what a step reads from a date',relation_id=APP,relation_type=2,start_event_app_type=1); print(json.dumps(r,ensure_ascii=False)[:300]); wid=(r.get('data') or r)['id']; json.dump(wid,open(p,'w')); print('workflow',wid)
raw=_fn.get_nodes(s,wid); rows=_fn.summarize_flow_nodes(raw,wid)['nodes']; start=rows[0]['id']; print([(x['name'],x['type'],x['id']) for x in rows])
if not [x for x in rows if x['type']==14]:
    _fn.save_node(s,wid,start,0,{'appId':W,'appType':1,'triggerId':'2','assignFieldIds':[],'operateCondition':[],'returns':[]},name='A record is added')
    tok={n:f'${start}-{i[n]}$' for n in names}
    r=_fn.add_node(s,wid,14,start,name='What the code step gets',action_id='102')
    rows=_fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes']; code=[x['id'] for x in rows if x['type']==14][0]
    _fn.save_node(s,wid,code,14,{'actionId':'102','code':'output = {r: JSON.stringify(input)};','inputDatas':[{'name':n.replace('TEST ','').replace(' ','_'),'value':tok[n]} for n in names],'version':''},name='What the code step gets')
    _fn.test_code(s,wid,code,base64.b64encode(b'output = {r: JSON.stringify(input)};').decode(),[{'name':'date_old','value':'1'}],action_id='102')
    _fn.add_node(s,wid,6,code,name='Write it down',action_id='2',app_id=W)
    rows=_fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes']; print([(x['name'],x['type'],x['id']) for x in rows])
for x in [x for x in rows if x['type'] in(0,6,14)]:
    d=_fn.get_node_detail(s,wid,x['id'],x['type']); d=d.get('data',d); print(x['name'],json.dumps({k:v for k,v in d.items() if v not in(None,'',[],{}) and k in('appId','triggerId','code','inputDatas','controls','actionId','fields','selectNodeId')},ensure_ascii=False)[:700])
