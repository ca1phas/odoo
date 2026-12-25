import sys,time
from lib import *
from lib import _wf,_fn
from hap_cli.core import instance as I
P='lb/turn.json'; F=json.load(open(P)); U=F['turn']; L=F['body']; lp=F['loop']; X=F['trial']
g=mk(U); b=mk(L); gs=next(i for i,r in g.nodes.items() if r['type']==0)
def setmax(n):
    d=copy.deepcopy(g.det[lp]); d['maxLoopCount']=n
    s.workflow_call('flowNode/saveNode',{'processId':U,'nodeId':lp,'flowNodeType':29,**{k:v for k,v in d.items() if k not in ('subProcessVariables','desc')}}); x=_fn.get_node_detail(s,U,lp,29); x=x.get('data',x); g.det[lp]=x; print('max',x['maxLoopCount'],'conditions',len(x['conditions'])); r=_wf.publish(s,U,True); assert r.get('isPublish'),r
setmax(3)
nm='It takes the turn, if nobody has it'; n=F['b3']; q=F['b2']
T=lambda: parref('transfer','transfer')
A=lambda: cond(n,nm,7,'421','rowid','Record ID',2,'1',[T()]); A9=lambda: cond(n,nm,7,'421','rowid','Record ID',2,'9',[T()])
E=lambda: cond(n,nm,7,'421',NOW_,'Reserving Now (Service)',2,'8'); D=lambda: cond(n,nm,7,'421',SINCE,'Reserving Since (Service)',6,'11',[ref(q,'Since when is a reservation broken off?',14,'102','limit','limit',12)])
V={'rowid #1 only':[{'spliceType':1,'conditions':[[A()]]}],'rowid #9 only':[{'spliceType':1,'conditions':[[A9()]]}],'rowid and empty':[{'spliceType':1,'conditions':[[A(),E()]]}],'two blocks 2,2':[{'spliceType':2,'conditions':[[A(),E()]]},{'spliceType':2,'conditions':[[A(),D()]]}],'one block two groups':[{'spliceType':1,'conditions':[[A(),E()],[A(),D()]]}]}
V['constant id']=[{'spliceType':1,'conditions':[[cond(n,nm,7,'421','rowid','Record ID',2,'1',[const('1e3e5551-84d5-4e6f-850e-bea57dba2134')])]]}]
V['reference']=[{'spliceType':1,'conditions':[[cond(n,nm,7,'421','6ac313b75e337edf2bf1ba04','Reference',33,'1',[const('URY/STOR/03854')])]]}]
V['from the line']=[{'spliceType':1,'conditions':[[cond(n,nm,7,'421','rowid','Record ID',2,'1',[ref(F['b1'],'Its line that changed last',7,'406','6ac327555e337edf2bf1bfb4','Transfer')])]]}]
V['from the code']=[{'spliceType':1,'conditions':[[cond(n,nm,7,'421','rowid','Record ID',2,'1',[ref(q,'Since when is a reservation broken off?',14,'102','id','id',12)])]]}]
V['from the code #9']=[{'spliceType':1,'conditions':[[cond(n,nm,7,'421','rowid','Record ID',2,'9',[ref(q,'Since when is a reservation broken off?',14,'102','id','id',12)])]]}]
if any('code' in a for a in sys.argv[1:]):
    code=b.code(q).split('output=')[0]+"output={now:now,limit:quiet>120?now-120:0,id:String(input.transfer||'none')};"
    b.set(q,{'inputDatas':[{'name':'changed','value':f"${F['b1']}-utime$"},{'name':'transfer','value':f'${PAR}-transfer$'}],'code':code})
    print(str(_fn.test_code(s,L,q,code,[{'name':'changed','value':'2026-12-25 22:50:10','type':2},{'name':'transfer','value':'x','type':2}],action_id='102'))[:120])
info=_wf.get_process_api_info(s,X); inp=[dict(c,value='x') for c in (info.get('inputs') or info.get('controls') or [])]
for k in sys.argv[1:]:
    b.set(n,{'filters':V[k]}); r=_wf.publish(s,L,True); assert r.get('isPublish'),r
    since=now().strftime('%Y-%m-%d %H:%M:%S'); s.workflow_call('process/startProcessByPBC',{'processId':X,'appId':APP,'title':k,'controls':inp})
    for _ in range(14):
        time.sleep(2); R=I.get_history_list(s,X,page_size=5,start_date=since)['data'] or []
        if R and R[0].get('completeDate'): break
    R2=I.get_history_list(s,L,page_size=9,start_date=since)['data'] or []
    d=I.get_history_detail(s,R2[-1]['id']); d=d.get('data',d)
    print('==',k,'| trial',R[0]['createDate'][11:],(R[0].get('completeDate') or '')[11:],'| rounds',len(R2),'| found by the 421:',[bool(w.get('sourceId')) for w in d['works'] if w['flowNode']['id']==n],'has the turn:',[bool(w.get('sourceId')) for w in d['works'] if w['flowNode']['id']==F['b5']])
