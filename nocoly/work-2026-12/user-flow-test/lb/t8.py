from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
U=F['turn']; L=F['body']; X=F['trial']
print('body',str(_wf.publish(s,L,True))[:160])
g=mk(U); lp=F['loop']; d=g.det[lp]; g.set(lp,lambda d:None)
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',U,'-a',APP],capture_output=True,text=True); print(r.stdout[-330:])
print('turn',str(_wf.publish(s,U,True))[:300])
# the trial: it waits for its turn, works 4 seconds, gives the turn back
f=mk(X); x=F['x']; t=F['t']
f.set(x,lambda d:d.update(fields=[{'fieldId':'run','type':2,'enumDefault':0,'fieldValue':f'${SYS}-instanceId$'}],executeType=2,nextExecute=True,subProcessId=U,selectNodeId=t))
if 'c' not in F:
    n=f.add(x,SEARCH,'The transfer, when it is my turn',action='406',ws=TR); nm='The transfer, when it is my turn'
    f.set(n,{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,nm,7,'406','rowid','Record ID',2,'1',[ref(t,'The transfer',7,'406','rowid','Record ID')]),cond(n,nm,7,'406',NOW_,'Reserving Now (Service)',2,'1',[sysref('instanceId','Execution instance ID')])]]}]}); F['c']=n; sv()
    code="var t0=Date.now();await new Promise(function(r){setTimeout(r,String(input.got||'')?4000:10);});output={from:String(t0),to:String(Date.now()),got:String(input.got||'')?'1':'0'};"
    k=f.add(n,CODE,'Work',action='102'); f.set(k,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':'got','value':f'${n}-rowid$'}],'code':code}); print(str(_fn.test_code(s,X,k,code,[{'name':'got','value':'x','type':2}],action_id='102'))[:200]); F['k']=k; sv()
    e=f.add(k,SEARCH,'The next one may start',action='421',ws=TR); nm='The next one may start'
    f.set(e,{'appId':TR,'appType':1,'actionId':'421','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(e,nm,7,'421','rowid','Record ID',2,'1',[ref(t,'The transfer',7,'406','rowid','Record ID')]),cond(e,nm,7,'421',NOW_,'Reserving Now (Service)',2,'1',[sysref('instanceId','Execution instance ID')])]]}],'fields':[{'fieldId':NOW_,'type':2,'enumDefault':0,'fieldValue':'','isClear':True},{'fieldId':SINCE,'type':6,'enumDefault':0,'fieldValue':'0'}]}); F['e']=e; sv()
f.show()
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',X,'-a',APP],capture_output=True,text=True); print(r.stdout[-330:])
print('trial',str(_wf.publish(s,X,True))[:300])
for w in (L,U,X): print(wf_info(w))
