import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); wid=json.load(open('../dates/flow_engine.json')); N=json.load(open('../dates/engine_nodes.json')); up=json.load(open('../dates/engine_up.json'))
start=[x['id'] for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes'] if x['type']==0][0]; end={'plus':'date_fx_id','fun':'string_fx_id'}
txt='\n'.join(f"{k}=${i}-{end.get(k.split('_')[1],'number_fx_id')}$" for k,i in N.items()); c=sh.c('Description')
if len(sys.argv)<2:
    _fn.save_node(s,wid,up,6,{'actionId':'2','appId':W,'appType':1,'selectNodeId':start,'fields':[{'fieldId':c['controlId'],'type':2,'enumDefault':c.get('enumDefault'),'fieldValue':txt,'fieldValueId':'','nodeId':'','nodeName':'','fieldValueName':'','isClear':False}]},name='Write it down')
    p=_wf.publish(s,wid,True); print('published',(p or {}).get('isPublish'),json.dumps((p or {}).get('processWarnings'),ensure_ascii=False)[:300],(p or {}).get('errorNodeIds'))
def cell(n,v): f=sh.c(n); return {'controlId':f['controlId'],'type':f['type'],'value':v,'controlName':f['controlName']}
v=sys.argv[1] if len(sys.argv)>1 else '2026-12-01 09:15:40'; names=['TEST date old','TEST date new','TEST time old','TEST time new']
r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':W,'appId':APP,'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','receiveControls':[cell('Name','TEST DATES '+v)]+[cell(n,v[:10] if sh.c(n)['type']==15 else v) for n in names]}); d=r.get('data',r); rid=d.get('data',d)['rowid']; print('record',rid); json.dump(rid,open('../dates/row2.json','w'))
def get():
    g=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W,'rowId':rid,'getType':1,'appId':APP}); t=json.dumps(g); g=g.get('data',g); return json.loads(g['rowData']) if isinstance(g.get('rowData'),str) else g
for k in range(20):
    time.sleep(1.5); x=get()
    if x.get(c['controlId']): break
R=dict(l.split('=',1) for l in (x.get(c['controlId']) or '').split('\n') if '=' in l); print('results',len(R)); same=[]
for q in ('le','ge','lt','plus','diff','fun'):
    for a,b,n in (('d0','d1','Date'),('t0','t1','Date & Time')):
        o,m=R.get(f'{a}_{q}'),R.get(f'{b}_{q}'); print(f"{q:5}{n:12} old {o!r:34} new {m!r:34} {'same' if o==m else 'DIFFERENT'}")
