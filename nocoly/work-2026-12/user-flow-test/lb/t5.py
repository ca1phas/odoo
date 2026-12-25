from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
U=F['turn']; g=mk(U); gs=next(i for i,r in g.nodes.items() if r['type']==0)
L=F['body']=g.det[F['loop']]['subProcessId']; sv()
_wf.rename_process(s,L,'Inventory Loop - until a transfer is free for the next reservation')
c=_wf.get_process_config(s,L); V=c.get('processVariables') or []; print([(x['controlId'],x['controlName']) for x in V])
v0=_wf.get_process_config(s,'6b0f821ed65a9e3ec9a2a6dd')['processVariables'][0]
want=[('transfer','The transfer'),('run','The reservation that waits for its turn'),('done','Filled when it has its turn')]
if len(V)<4 or not any(x['controlId']=='done' for x in V):
    idx=[x for x in V if x['controlName'].lower()=='index']
    r=_wf.save_process_config(s,L,{'isSaveVariables':True,'processVariables':idx+[dict(v0,controlId=i,controlName=i,desc=d) for i,d in want]}); print(str(r)[:160])
c=_wf.get_process_config(s,L); print([(x['controlId'],x['controlName'],x['type'],x.get('processVariableType')) for x in c['processVariables']])
b=mk(L); bs=next(i for i,r in b.nodes.items() if r['type']==0); b.show(); print(json.dumps(b.det[bs])[:300])
prev=bs
def step(key,after,typ,name,cfg,action='',ws=''):
    if key not in F: F[key]=b.add(after,typ,name,action=action,ws=ws); sv()
    if cfg: b.set(F[key],cfg(F[key]) if callable(cfg) else cfg)
    return F[key]
T=lambda: parref('transfer','transfer'); R=lambda: parref('run','run')
LT='6ac327555e337edf2bf1bfb4'
a=step('b1',bs,SEARCH,'Its line that changed last',lambda n:{'appId':SML,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,'Its line that changed last',7,'406',LT,'Transfer',29,'33',[T()],1)]]}],'sorts':[{'controlId':'utime','controlType':16,'isAsc':False}]},'406',SML)
code1="""// A reservation takes its turn for as long as it works. One that was broken off never gives it back: when the turn was taken more than
// two minutes ago and no line of the transfer changed for two minutes, the next one may have it.
var now=Math.floor(Date.now()/1000),t=String(input.changed||'').trim().replace(' ','T');
if(/T\\d\\d:\\d\\d$/.test(t))t+=':59';
var c=Date.parse(t.slice(0,19)+'+08:00')/1000,quiet=isFinite(c)?now-c:1e9;
output={now:now,limit:quiet>120?now-120:0};"""
q=step('b2',a,CODE,'Since when is a reservation broken off?',lambda n:{'actionId':'102','maxRetries':1,'inputDatas':[{'name':'changed','value':f'${a}-utime$'}],'code':code1},'102')
r=_fn.test_code(s,L,q,code1,[{'name':'changed','value':'2026-12-25 22:50:10','type':2}],action_id='102'); print('test',str(r)[:300])
code2="""// Two reservations may have found the transfer free at the same moment. The last one to write has the turn: wait until every write is in, then look.
var i=Number(input.round)||1;
await new Promise(function(r){setTimeout(r,i<5?1200:i<10?2500:5000);});
output={ok:'1'};"""
b._read(); cs=[(c['controlId'],c['type']) for c in (_fn.get_node_detail(s,L,q,14).get('controls') or [])]; print('results',cs)
u=step('b3',q,SEARCH,'It takes the turn, if nobody has it',lambda n:{'appId':TR,'appType':1,'actionId':'421','executeType':2,
  'filters':[{'spliceType':1,'conditions':[[cond(n,'It takes the turn, if nobody has it',7,'421','rowid','Record ID',2,'1',[T()]),cond(n,'It takes the turn, if nobody has it',7,'421',NOW_,'Reserving Now (Service)',2,'8')]]},
             {'spliceType':2,'conditions':[[cond(n,'It takes the turn, if nobody has it',7,'421','rowid','Record ID',2,'1',[T()]),cond(n,'It takes the turn, if nobody has it',7,'421',SINCE,'Reserving Since (Service)',6,'11',[ref(q,'Since when is a reservation broken off?',14,'102','limit','limit',12)])]]}],
  'fields':[{'fieldId':NOW_,'type':2,'enumDefault':0,'fieldValue':f'${PAR}-run$'},{'fieldId':SINCE,'type':6,'enumDefault':0,'fieldValue':f'${q}-now$'}]},'421',TR)
w=step('b4',u,CODE,'Somebody else may write at the same moment',lambda n:{'actionId':'102','maxRetries':1,'inputDatas':[{'name':'round','value':f'${PAR}-661cd0877daad676dc907b27$'}],'code':code2},'102')
r=_fn.test_code(s,L,w,code2,[{'name':'round','value':'1','type':2}],action_id='102'); print('test',str(r)[:200])
o=step('b5',w,SEARCH,'Has it got the turn?',lambda n:{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,'Has it got the turn?',7,'406','rowid','Record ID',2,'1',[T()]),cond(n,'Has it got the turn?',7,'406',NOW_,'Reserving Now (Service)',2,'1',[R()])]]}]},'406',TR)
z=step('b6',o,ACTION,'Then the waiting ends',None,'2',L)
b.show()
