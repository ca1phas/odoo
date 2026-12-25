from fixlib import *
from fixlib import _fn,_wf
P='wmslib/b19.json'; F=json.load(open(P)) if os.path.exists(P) else {}
sv=lambda: json.dump(F,open(P,'w'))
MO=ws_id('Manufacturing Orders'); SML=ws_id('Stock Move Lines'); LOT=ws_id('Lots & Serial Numbers')
CT='6b200bba6833155b66a63a4e'; FT='6b200bba6833155b66a63a50'; ST='6b200bba6833155b66a63a39'; TR='6ac327555e337edf2bf1bfb4'; LT='6ac327555e337edf2bf1bfaa'; SS='6ac3239c0e590eb436fe2dec'
U='6b2e2dc1bb0a1fd6d9c6e88e'; K='6b2e2dc1bb0a1fd6d9c6e890'
N='Manufacturing - A finished order names the lots used and made'; SN='Manufacturing Sub - A lot is named on its order'
def mk(wid,name): f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'MRP-B19','wms',set(),set(); f.info=dict(name=name); f._read(); return f
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def ref(n,name,nt,act,cid,label): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'controlId':cid,'controlName':label,'sureNodeId':n}
if 'wid' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When a manufacturing order is done, the lots and serial numbers of its components and of its finished products are named on the order, so that a lot shows what it was made from and what was made from it.'],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); F['wid']=d.get('id') if isinstance(d,dict) else d; sv()
f=mk(F['wid'],N); st=next(i for i,r in f.nodes.items() if r['type']==0); S0='An order is done'
if len(f.nodes)==1:
    done=[{'value':{'key':'88d53add-4d58-458a-b11c-30c5a820eabe','value':'Done'}}]
    _fn.save_node(s,f.wid,st,0,{'appId':MO,'appType':1,'triggerId':'4','assignFieldIds':[ST],'returns':[],'operateCondition':[[cond(st,S0,0,'',ST,'State',11,'9',done),cond(st,S0,0,'',CT,'Components Transfer',29,'31',en=1),cond(st,S0,0,'',FT,'Finished Products Transfer',29,'31',en=1)]]},name=S0); f._read()
    p=f.add(st,DELAY,'Its transfers are posted first',action='301'); f.set(p,lambda d:d['secondFieldValue'].update(fieldValue='20'))
    def many(after,name,fid,label):
        n=f.add(after,MANY,name,action='400',ws=SML)
        cs=[cond(n,name,13,'400',TR,'Transfer',29,'33',[ref(st,S0,0,'',fid,label)],1),cond(n,name,13,'400',LT,'Lot/Serial Number',29,'31',en=1),cond(n,name,13,'400',SS,'Status',11,'9',[{'value':{'key':'74349f32-44c3-4958-918a-76e94e66c1de','value':'Done'}}])]
        f.set(n,{'appId':SML,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[cs]}],'executeType':2}); return n
    a=many(p,'The lots used',CT,'Components Transfer')
    x=f.add(a,SUB,'Each lot used is named on the order',ws=SML); f.set(x,{'appId':SML,'appType':1,'selectNodeId':a,'executeType':2,'subProcessId':'','subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    f._read(); F['sub']=f.det[x]['subProcessId']; F.update(a=a,x=x); sv()
    b=many(x,'The lots made',FT,'Finished Products Transfer')
    y=f.add(b,SUB,'Each lot made is named on the order',ws=SML); f.set(y,{'appId':SML,'appType':1,'selectNodeId':b,'executeType':2,'subProcessId':F['sub'],'subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000}); F.update(b=b,y=y); sv()
g=mk(F['sub'],SN); gs=next(i for i,r in g.nodes.items() if r['type']==0); gn=g.nodes[gs]['name']; print('sub',F['sub'],wf_info(F['sub'])['name'],g.det[gs].get('appId'))
if len(g.nodes)==1:
    def find(after,name,fid,label):
        n=g.add(after,SEARCH,name,action='406',ws=MO); g.set(n,{'appId':MO,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[[cond(n,name,7,'406',fid,label,29,'33',[ref(gs,gn,0,'',TR,'Transfer')],1)]]}],'executeType':2}); return n
    def fork(after,name,n,nn):
        had=set(g.nodes); g.add(after,BRANCH,name,extra={'gatewayType':2}); ps=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in had]; c=[[cond(n,nn,7,'406','rowid','Record ID',2,'7')]]
        g.set(ps[0],lambda d:d.update(name='Yes',operateCondition=c,conditions=c)); g.set(ps[1],lambda d:d.update(name='No',operateCondition=[],conditions=[])); return ps
    def upd(after,name,n,nn,fid,):
        k=g.add(after,ACTION,name,action='2',ws=MO); g.set(k,{'appId':MO,'appType':1,'actionId':'2','selectNodeId':n,'executeType':0,'fields':[{'fieldId':fid,'type':29,'enumDefault':2,'addType':1,'nodeAppType':1,'nodeAppId':SML,'nodeId':gs,'sureNodeId':gs,'nodeName':gn,'nodeTypeId':0,'nodeActionId':'','fieldValueId':LT,'fieldValueName':'Lot/Serial Number','fieldValueType':'29'}]}); return k
    A1='The order it was used in'; n1=find(gs,A1,CT,'Components Transfer'); p1=fork(n1,'Was it a component?',n1,A1); upd(p1[0],'It joins the lots used',n1,A1,U)
    A2='The order it came out of'; n2=find(p1[1],A2,FT,'Finished Products Transfer'); p2=fork(n2,'Was it a finished product?',n2,A2); upd(p2[0],'It joins the lots made',n2,A2,K)
g.show(); f.show()
for w in (g.wid,f.wid):
    r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(r.stdout[-220:],r.stderr[-200:])
print([ (k,v) for n in g.det.values() if n.get('actionId')=='2' for x in n['fields'] for k,v in x.items() if v not in(None,'',[],False)])
