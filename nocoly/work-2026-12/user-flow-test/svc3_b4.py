from fixlib import *
from fixlib import _fn
PR=ws_id('Projects'); T=ws_id('Tasks'); RT='6b2a01444c38d63d3e7e7e39'
tw=Sheet('Tasks','PRJ-B4','service'); REC=tw.c('Recurrent'); PJ=tw.c('Project'); print(REC['controlId'],REC['type'],PJ['controlId'])
N='Project - Recurring Tasks is switched off'
r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When Recurring Tasks is switched off on a project, its tasks stop repeating.'],capture_output=True,text=True)
d=json.loads(r.stdout); d=d.get('data',d); wid=d.get('id') if isinstance(d,dict) else d; open('svc3_b4.id','w').write(wid); print('WID',wid)
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'PRJ-B4','service',set(),set(); f.info=dict(name=N); f._read()
st=next(i for i,r in f.nodes.items() if r['type']==0); SN='Recurring Tasks is switched off'
con=[[{'nodeId':st,'nodeName':SN,'nodeType':0,'appType':1,'actionId':'','filedId':RT,'filedValue':'Recurring Tasks','filedTypeId':36,'enumDefault':0,'conditionId':'30','conditionValues':[]}]]
_fn.save_node(s,wid,st,0,{'appId':PR,'appType':1,'triggerId':'4','assignFieldIds':[RT],'operateCondition':con,'returns':[]},name=SN); f._read()
q=f.add(st,MANY,'Its tasks no longer repeat',action='412',ws=T)
base={'nodeId':q,'nodeName':'Its tasks no longer repeat','nodeType':13,'appType':1,'actionId':'412'}
c=[dict(base,filedId=PJ['controlId'],filedValue='Project',filedTypeId=29,enumDefault=PJ['enumDefault'],conditionId='33',conditionValues=[{'nodeId':st,'nodeName':SN,'nodeType':0,'appType':1,'controlId':'rowid','controlName':'Record ID','sureNodeId':st}]),
   dict(base,filedId=REC['controlId'],filedValue='Recurrent',filedTypeId=36,enumDefault=0,conditionId='29',conditionValues=[])]
f.set(q,{'appId':T,'appType':1,'actionId':'412','filters':[{'spliceType':1,'conditions':[c]}],'fields':[{'fieldId':REC['controlId'],'type':36,'enumDefault':0,'fieldValue':'0'}],'executeType':2})
x=f.d(q); print(json.dumps(x['fields'])[:300]); print([(k['filedId'][-4:],k['conditionId'],k['conditionValues'][:1] and k['conditionValues'][0].get('controlId')) for k in x['filters'][0]['conditions'][0]])
y=f.d(st); print(y['triggerId'],y['assignFieldIds'],[(k['filedId'][-4:],k['conditionId']) for k in y['operateCondition'][0]])
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',wid,'-a',APP],capture_output=True,text=True); print(r.stdout[-300:])
if 'canPublish  true' in r.stdout:
    r=subprocess.run(['hap','--profile','nocoly','workflow','publish',wid],capture_output=True,text=True); print(r.stdout[-100:],r.stderr[-200:]); i=wf_info(wid); print(i)
    change_log(kind='new workflow',id=wid,name=N,finding='PRJ-B4',lane='service',what='Recurring Tasks switched off on a project takes the tick Recurrent off its tasks',before=None)
