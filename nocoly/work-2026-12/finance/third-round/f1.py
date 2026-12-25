import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _fn,_wf
JI,INV=ws_id('Journal Items'),ws_id('Invoices'); SUBW='6b18d41d37de72479d8a1a09'; DATE='6b1520c66833155b66a413e2'; AD='6aa9f847e54d2a34fa4dfef0'; DRAFT='5d5b96a2-bf8b-5284-b9e7-9b8563fa5706'
g=Flow('6b1530fa9f49f7a967ab8bfe','FINB-B1','finance'); pat=g.d('Its journal items back to draft'); g.drop()
b=Flow('6b1613c4406cffbe8ad9d1f5','FINB-B1','finance',quiet=0); b.drop()
f=Flow(SUBW,'FINB-B1','finance')
try:
    doc='6b18d41ea7d279fdd15112dc'; N='Its draft items take its date'
    q=f.add('6b18d42ba7d279fdd15116d6',MANY,N,action='412',ws=JI)
    d=json.loads(json.dumps(pat)); d.pop('name'); d.pop('id',None); c=d['filters'][0]['conditions'][0][0]; c.update(nodeId=q,nodeName=N); c['conditionValues'][0].update(nodeId=doc,nodeName='The document')
    st=json.loads(json.dumps(f.d('6b18d42ba7d279fdd15116d6')['conditions'][0][1])); print('type cond',json.dumps(st['conditionValues'],ensure_ascii=False)[:200])
    st.update(nodeId=q,nodeName=N,nodeType=13,appType=1,actionId='412',filedId='6b1520c66833155b66a413eb',filedValue='Status',conditionId='1',advancedSetting=None); st['conditionValues']=[dict(st['conditionValues'][0],value={'key':DRAFT,'value':'Draft'})]
    d['filters'][0]['conditions']=[[c,st]]
    x=d['fields'][0]; x.update(fieldId=DATE,desc='',type=15,enumDefault=0,fieldValue='',alias='date',nodeId=doc,sureNodeId=doc,nodeAppId=INV,nodeAppType=1,nodeName='The document',fieldValueId=AD,fieldValueName='Accounting Date',fieldValueType=15,nodeTypeId=7,nodeActionId='406'); f.set(q,d)
    z=f.d(q); print(json.dumps([{k:v for k,v in y.items() if v not in(None,'',[],0,False)} for y in z['fields']],ensure_ascii=False)); f.diff()
    f.publish([N],"The draft items of a journal entry take the entry's Accounting Date, so reports with drafts count them")
except Exception as e: print('ERR',repr(e)[:900]); f.drop(); sys.exit(1)
NM="Invoicing - A draft entry's items follow its date"
r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',NM,'-d',"When the Accounting Date of a draft journal entry changes, its journal items take the new date."],capture_output=True,text=True)
d=json.loads(r.stdout); d=d.get('data',d); wid=d.get('id') if isinstance(d,dict) else d; print('WID',wid)
k=Flow.__new__(Flow); k.wid,k.finding,k.lane,k.added,k.replaced=wid,'FINB-B1','finance',set(),set(); k.info=dict(name=NM); k._read(); s0=next(i for i,r in k.nodes.items() if r['type']==START)
cond=lambda fid,nm,key,v:{'nodeId':s0,'nodeName':"A draft entry's date changes",'nodeType':0,'appType':1,'actionId':'','filedId':fid,'filedValue':nm,'filedTypeId':11,'enumDefault':0,'conditionId':'1','conditionValues':[{'nodeId':'','controlId':'','value':{'key':key,'value':v}}]}
inv=Sheet('Invoices','FINB-B1','finance'); opt=lambda n,v:next(o['key'] for o in inv.c(n)['options'] if o['value']==v and not o.get('isDeleted'))
con=[[cond('6aa9f847e54d2a34fa4dfeee','Type',opt('Type','Journal Entry'),'Journal Entry'),cond('6aa9f847e54d2a34fa4dfeef','Status',opt('Status','Draft'),'Draft')]]
_fn.save_node(s,wid,s0,0,{'appId':INV,'appType':1,'triggerId':'4','assignFieldIds':[AD],'operateCondition':con,'returns':[]},name="A draft entry's date changes"); k._read()
u=k.add(s0,SUB,'Its items take the date',ws=INV); k.set(u,{'appId':INV,'appType':1,'selectNodeId':s0,'executeType':1,'nextExecute':True,'executeAll':False,'executeAllCount':50000,'fromTrigger':True,'fields':[],'subProcessId':SUBW})
z=k.d(s0); print({n:z.get(n) for n in('triggerId','assignFieldIds')},[[c['filedValue'],c['conditionId'],c['conditionValues'][0]['value']] for c in z['operateCondition'][0]],k.d(u)['subProcessId'])
ok=k.check(); print('check',ok[0]); 
if ok[0]: print('published',(_wf.publish(s,wid,True) or {}).get('isPublish')); change_log(kind='workflow',id=wid,name=NM,finding='FINB-B1',lane='finance',what='new workflow',before='',after=wf_info(wid)['version'])
