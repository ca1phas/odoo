from lib import *
from lib import _wf,_fn
MO=ws_id('Manufacturing Orders'); LT='6ac327555e337edf2bf1bfb4'; LL='6ac327555e337edf2bf1bfaa'; LS='6ac3239c0e590eb436fe2dec'; BPT='6b29ff3f3c113f17705ed3ff'; CLOSED='6b2aae894c38d63d3e7f4aef'; CAT='6ac3caa791143e1169ecd181'
NAMER='6b2e2e46e4b29d3f7dec72d3'; CLOSER='6b2aae8ee4b29d3f7da03467'; DONE_L=[const({'key':'74349f32-44c3-4958-918a-76e94e66c1de','value':'Done'})]
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
N='Manufacturing - The lots of by-products are named on their order'
if 'byp' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When by-products are put into stock, at once or later by hand, their lots and serial numbers are named on the manufacturing order they came out of. After that the order is closed.'],capture_output=True,text=True); d=json.loads(r.stdout); d=d.get('data',d); F['byp']=d['id']; sv()
W=F['byp']; f=mk(W,'MRP-B19','mrp'); st=next(i for i,r in f.nodes.items() if r['type']==0); S0='A manufacturing transfer is done'
if len(f.nodes)==1:
    c=[cond(st,S0,0,'',TSTATUS,'Status',11,'9',[const({'key':'6b909437-554e-4490-8b79-f6f936c9ce72','value':'Done'})]),cond(st,S0,0,'',CAT,'Operation Category',11,'9',[const({'key':'3dde16d9-bcfb-5adb-bb6b-826fd3fd66b8','value':'Manufacturing'})])]; c[1]['sourceType']=11
    _fn.save_node(s,W,st,0,{'appId':TR,'appType':1,'triggerId':'4','assignFieldIds':[TSTATUS],'returns':[],'operateCondition':[c]},name=S0); f._read()
    p=f.add(st,DELAY,'Its order names it first',action='301'); f.set(p,lambda d:d['secondFieldValue'].update(fieldValue='20'))
    nm='The order it holds the by-products of'; n=f.add(p,SEARCH,nm,action='406',ws=MO); f.set(n,{'appId':MO,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,nm,7,'406',BPT,'By-Products Transfer',29,'33',[ref(st,S0,0,'','rowid','Record ID')],1),cond(n,nm,7,'406',CLOSED,'Closed',36,'30')]]}]})
    had=set(f.nodes); f.add(n,BRANCH,'Is it a transfer of by-products?',extra={'gatewayType':2}); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; c=[[cond(n,nm,7,'406','rowid','Record ID',2,'7')]]
    f.set(ps[0],lambda d:d.update(name='Yes',operateCondition=c,conditions=c)); f.set(ps[1],lambda d:d.update(name='No',operateCondition=[],conditions=[]))
    l=f.add(ps[0],MANY,'Its lines with a lot',action='400',ws=SML); f.set(l,{'appId':SML,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[[cond(l,'Its lines with a lot',13,'400',LT,'Transfer',29,'33',[ref(st,S0,0,'','rowid','Record ID')],1),cond(l,'Its lines with a lot',13,'400',LL,'Lot/Serial Number',29,'31',en=1),cond(l,'Its lines with a lot',13,'400',LS,'Status',11,'9',DONE_L)]]}],'executeType':2})
    x=f.add(l,SUB,'Each lot is named on the order',ws=SML); f.set(x,{'appId':SML,'appType':1,'selectNodeId':l,'executeType':2,'subProcessId':NAMER,'subProcessName':'Manufacturing Sub - A lot is named on its order','nextExecute':True,'fields':[],'executeAllCount':50000})
    o=f.add(x,MANY,'That order, to close it',action='400',ws=MO); f.set(o,{'appId':MO,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[[cond(o,'That order, to close it',13,'400','rowid','Record ID',2,'1',[ref(n,nm,7,'406','rowid','Record ID')])]]}],'executeType':2})
    y=f.add(o,SUB,'The order is closed five minutes later',ws=MO); f.set(y,{'appId':MO,'appType':1,'selectNodeId':o,'executeType':2,'subProcessId':CLOSER,'subProcessName':'Manufacturing - A finished order is closed','nextExecute':False,'fields':[],'executeAllCount':50000})
f.show(); r=_wf.publish(s,W,True); print(r.get('isPublish'),r.get('processWarnings'),r.get('errorNodeIds')); print(wf_info(W))
d=_fn.get_node_detail(s,W,st,0); d=d.get('data',d); print(d.get('triggerId'),d.get('assignFieldIds'),[[(x['filedValue'],x['conditionId'],x['filedTypeId'],x.get('sourceType'),[v.get('value') and v['value'].get('value') for v in x['conditionValues']]) for x in g] for g in d.get('operateCondition') or d.get('conditions') or []])
