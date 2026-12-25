import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); I={c['controlName']:c for c in sh.controls}; rows=lambda w:[x for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes'] if x['type']!=100 and x['id']!='643386f31774b22055074673']
# 1. copies, one step more in the engine trial
wid=json.load(open('../dates/flow_engine.json')); R=rows(wid); start=R[0]['id']
def copyf(t,src): a,b=I[t],I[src]; return {'fieldId':a['controlId'],'type':a['type'],'enumDefault':0,'fieldValue':'','fieldValueId':b['controlId'],'fieldValueType':str(b['type']),'fieldValueName':b['controlName'],'nodeId':start,'nodeName':'A record is added','nodeTypeId':0,'nodeAppType':1,'isClear':False}
if not [x for x in R if x['name']=='Copy the dates']:
    had={x['id'] for x in R}; _fn.add_node(s,wid,6,json.load(open('../dates/engine_up.json')),name='Copy the dates',action_id='2',app_id=W); n=[x['id'] for x in rows(wid) if x['id'] not in had][0]
    _fn.save_node(s,wid,n,6,{'actionId':'2','appId':W,'appType':1,'selectNodeId':start,'fields':[copyf('TEST v1','TEST date old'),copyf('TEST v2','TEST date new'),copyf('TEST v3','TEST date new'),copyf('TEST v5','TEST time old'),copyf('TEST v8','TEST time new'),copyf('TEST v4','TEST time new')]},name='Copy the dates'); print('published',_wf.publish(s,wid,True).get('isPublish'))
# 2. a start by date
w=json.load(open('../dates/flow_date.json')); st=rows(w)[0]['id']
if len(rows(w))==1:
    _fn.save_node(s,w,st,0,{'appId':W,'appType':6,'assignFieldId':I['TEST time new']['controlId'],'executeTimeType':2,'number':1,'unit':1,'time':'08:00','endTime':'08:00','frequency':0,'operateCondition':[]},name='A minute after TEST time new')
    _fn.add_node(s,w,6,st,name='Say so',action_id='2',app_id=W); u=[x['id'] for x in rows(w) if x['type']==6][0]
    _fn.save_node(s,w,u,6,{'actionId':'2','appId':W,'appType':1,'selectNodeId':st,'fields':[{'fieldId':I['S26 plan']['controlId'],'type':2,'enumDefault':I['S26 plan'].get('enumDefault'),'fieldValue':'started by its date','fieldValueId':'','nodeId':'','nodeName':'','fieldValueName':'','isClear':False}]},name='Say so'); print('start by date published',_wf.publish(s,w,True).get('isPublish'))
v=now().strftime('%Y-%m-%d %H:%M:%S'); v=(now()+datetime.timedelta(seconds=5)).strftime('%Y-%m-%d %H:%M:%S'); print('time',v)
def cell(n,x): f=I[n]; return {'controlId':f['controlId'],'type':f['type'],'value':x,'controlName':f['controlName']}
r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':W,'appId':APP,'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','receiveControls':[cell('Name','TEST DATES '+v)]+[cell(n,v[:10] if I[n]['type']==15 else v) for n in ('TEST date old','TEST date new','TEST time old','TEST time new')]}); d=r.get('data',r); rid=d.get('data',d)['rowid']; json.dump(rid,open('../dates/row3.json','w')); print('record',rid)
def get():
    g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W,'rowId':rid,'getType':1,'appId':APP}); g=g.get('data',g); return json.loads(g['rowData']) if isinstance(g.get('rowData'),str) else g
t0=time.time(); said=False
while time.time()-t0<100:
    time.sleep(3); x=get()
    if x.get(I['TEST v8']['controlId']) and not said: said=True; print({n:x.get(I[n]['controlId']) for n in ('TEST date old','TEST time old','TEST v1','TEST v2','TEST v3','TEST v4','TEST v5','TEST v8')},f'after {time.time()-t0:.0f} s')
    if x.get(I['S26 plan']['controlId']): print('the start by date came',x.get(I['S26 plan']['controlId']),f'after {time.time()-t0:.0f} s, at {now():%H:%M:%S}'); break
else: print('no start by date within 100 s')
