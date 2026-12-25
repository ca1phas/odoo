import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import mk as _mk,cond,ref
from fixlib import *
from fixlib import _ws,_wf,_fn
P='wmslib/r.json'; F=json.load(open(P)) if os.path.exists(P) else {}
sv=lambda: json.dump(F,open(P,'w'))
SML=ws_id('Stock Move Lines'); MV=ws_id('Stock Moves'); ST='6ac3239c0e590eb436fe2dec'; DONE='74349f32-44c3-4958-918a-76e94e66c1de'; CAN='050a2ba8-ad7f-4337-9914-d89e9d25c587'; SM='6ac327555e337edf2bf1bfac'
w=Sheet('Stock Move Lines','WMS-B5','wms')
if 'pid' not in F:
    had={b['btnId'] for b in w.buttons()}
    r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','create-custom-action',SML,'-a',APP,'--action-spec',json.dumps({'name':'Delete Line','type':'triggerWorkflow'})],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); F['pid']=d.get('processId'); F['btn']=[b for b in w.buttons() if b['btnId'] not in had][0]['btnId']; sv(); print('new',F)
b=w.button('Delete Line'); u=copy.deepcopy(Sheet('Stock Moves').button('Unassign')['filters']); g=u[0]['groupFilters']; one=[x for x in g if x['dataType']==11][0]; u[0]['groupFilters']=[{**one,'controlId':ST,'values':[k]} for k in(DONE,CAN)]
b.update(filters=u,showType=2,clickType=2,confirmMsg='Delete this line? The quantity of the operation follows.',sureName='Delete',cancelName='Cancel',desc='Takes this line off the transfer. A line that is done or cancelled cannot be deleted.',appId=APP)
_ws.save_button(s,SML,b,app_id=APP); b=w.button('Delete Line'); print({k:b.get(k) for k in('btnId','showType','clickType','workflowType','isAllView','confirmMsg','sureName','desc')},[(x['controlId'],x['filterType'],x['values']) for x in b['filters'][0]['groupFilters']])
f=_mk(F['pid'],'Delete Line'); f.finding='WMS-B5'; st=next(i for i,r in f.nodes.items() if r['type']==0); S0=f.nodes[st]['name']; print(S0,len(f.nodes))
if len(f.nodes)==1:
    O='Its operation'; o=f.add(st,SEARCH,O,action='406',ws=MV); f.set(o,{'appId':MV,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(o,O,7,'406','rowid','Record ID',2,'1',[ref(st,S0,0,'',SM,'Stock Move')])]]}]})
    D='Delete the open line'; d=f.add(o,MANY,D,action='413',ws=SML)
    v=lambda k,n:[{'value':{'key':k,'value':n}}]
    f.set(d,{'appId':SML,'appType':1,'actionId':'413','execute':False,'destroy':False,'filters':[{'spliceType':1,'conditions':[[cond(d,D,13,'413','rowid','Record ID',2,'9',[ref(st,S0,0,'','rowid','Record ID')]),cond(d,D,13,'413',ST,'Status',11,'10',v(DONE,'Done')),cond(d,D,13,'413',ST,'Status',11,'10',v(CAN,'Cancelled'))]]}]})
    f.add(d,BRANCH,'Is its operation there?',extra={'gatewayType':2}); ps=[r['id'] for r in f.rows if r['type']==PATH]
    c=[[cond(o,O,7,'406','rowid','Record ID',2,'7')]]; f.set(ps[0],lambda x:x.update(name='Yes',operateCondition=c,conditions=c)); f.set(ps[1],lambda x:x.update(name='No',operateCondition=[],conditions=[]))
    x=f.add(ps[0],SUB,'What is its operation now?',ws=MV); f.set(x,{'appId':MV,'appType':1,'selectNodeId':o,'executeType':1,'subProcessId':'6b2c2de4fde3866cd8cffb72','subProcessName':'Inventory Sub - An operation after its lines were changed by hand','nextExecute':True,'fields':[],'executeAllCount':50000})
f.show(); f._read(); dn=f.det[f.id('Delete the open line')]; print([(c['filedValue'],c['conditionId'],[v.get('value') or v.get('controlName') for v in c['conditionValues']]) for c in dn['filters'][0]['conditions'][0]])
ok,t=f.check(); print(ok,re.sub(r'\s+',' ',t)[:200])
if ok and 'go' in sys.argv:
    print((_wf.publish(s,F['pid'],True) or {}).get('isPublish')); i=wf_info(F['pid']); print(i)
    change_log(kind='button',id=F['btn'],name='Delete Line',finding='WMS-B5',lane='wms',what='new button on Stock Move Lines, shown on lines that are not Done or Cancelled',before=''); change_log(kind='new workflow',id=F['pid'],name=i['name'],finding='WMS-B5',lane='wms',what='deletes the open line and counts its operation again',before='',after=i['version'])
