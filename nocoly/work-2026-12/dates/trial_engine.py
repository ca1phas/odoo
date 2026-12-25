import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); P='../dates/flow_engine.json'
if not os.path.exists(P): r=_wf.create_process(s,name='TEST DATES what the engine does with a date',relation_id=APP,relation_type=2,start_event_app_type=1); json.dump((r.get('data') or r)['id'],open(P,'w'))
wid=json.load(open(P)); rows=lambda:[x for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes'] if x['type']!=100 and x['id']!='643386f31774b22055074673']; R=rows(); start=R[0]['id']; print('workflow',wid,len(R),'steps')
X={'d0':sh.c('TEST date old'),'d1':sh.c('TEST date new'),'t0':sh.c('TEST time old'),'t1':sh.c('TEST time new')}
def cond(me,c,cid): return {'nodeId':me,'nodeName':'','nodeType':18,'appType':1,'actionId':'107','filedId':c['controlId'],'filedValue':c['controlName'],'sourceType':0,'filedTypeId':c['type'],'enumDefault':0,'conditionId':cid,'value':None,'conditionValues':[{'nodeId':start,'nodeName':'A record is added','nodeType':0,'appType':1,'actionId':'','controlId':c['controlId'],'controlName':c['controlName'],'sourceType':0,'value':None,'type':None}]}
if len(R)==1:
    _fn.save_node(s,wid,start,0,{'appId':W,'appType':1,'triggerId':'2','assignFieldIds':[],'operateCondition':[],'returns':[]},name='A record is added'); prev=start; N={}
    def add(typ,name,act,cfg,app=''):
        global prev
        had={x['id'] for x in rows()}; _fn.add_node(s,wid,typ,prev,name=name,action_id=act,app_id=app); nid=[x['id'] for x in rows() if x['id'] not in had][0]; c=cfg(nid) if callable(cfg) else cfg; _fn.save_node(s,wid,nid,typ,{'actionId':act,**c},name=name); prev=nid; return nid
    for k,c in X.items():
        for nm,cid in (('le','42'),('ge','40'),('lt','17')): N[f'{k}_{nm}']=add(9,f'{k} {nm}','107',lambda me,c=c,cid=cid:{'appId':W,'appType':1,'execute':True,'reportType':0,'nullZero':True,'filters':[{'spliceType':1,'conditions':[[cond(me,c,cid)]]}]},W)
        N[f'{k}_plus']=add(9,f'{k} plus','101',{'number':1,'formulaValue':'+1d','fieldNodeId':start,'fieldNodeType':0,'fieldNodeName':'A record is added','fieldControlId':c['controlId'],'fieldControlName':c['controlName'],'fieldAppType':1,'unit':1,'showFormat':'4'})
        N[f'{k}_diff']=add(9,f'{k} diff','104',{'number':1,'startTime':{'fieldNodeId':start,'fieldNodeName':'A record is added','fieldNodeType':0,'fieldAppType':1,'fieldControlId':c['controlId'],'fieldControlName':c['controlName']},'endTime':{'fieldNodeId':'5d39140d381d42d20db0c4da','fieldNodeType':100,'fieldNodeName':'System','fieldAppType':100,'fieldControlId':'nowTime','fieldControlName':'Current time'},'outUnit':3})
        t=f"${start}-{c['controlId']}$"; N[f'{k}_fun']=add(9,f'{k} fun','106',{'number':2,'execute':True,'type':2,'formulaValue':f'CONCAT(YEAR({t}),"-",MONTH({t}),"|",LEFT({t},10),"|",DATEADD({t},"+1M",1))'})
    json.dump(N,open('../dates/engine_nodes.json','w')); up=add(6,'Write it down','2',{'appId':W,'appType':1,'selectNodeId':start,'fields':[]},W); json.dump(up,open('../dates/engine_up.json','w'))
print(len(rows()),'steps now')
