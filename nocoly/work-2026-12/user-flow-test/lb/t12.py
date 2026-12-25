import sys
from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); U=F['turn']; L=F['body']; lp=F['loop']
g=mk(U); b=mk(L); q=F['b2']; n=F['b3']; nm='It takes the turn, if nobody has it'
code="""// A reservation keeps its turn for as long as it works. One that was broken off never gives it back: when it took the turn more than
// two minutes ago and no line of the transfer changed for two minutes, the next one may have it. limit = older than this is broken off.
var now=Math.floor(Date.now()/1000),t=String(input.changed||'').trim().replace(' ','T');
if(/T\\d\\d:\\d\\d$/.test(t))t+=':59';
var c=Date.parse(t.slice(0,19)+'+08:00')/1000,quiet=isFinite(c)?now-c:1e9;
output={now:now,limit:quiet>120?now-120:0,id:String(input.transfer||'none')};"""
b.set(q,{'inputDatas':[{'name':'changed','value':f"${F['b1']}-utime$"},{'name':'transfer','value':f'${PAR}-transfer$'}],'code':code})
print(str(_fn.test_code(s,L,q,code,[{'name':'changed','value':'2026-12-25 22:50:10','type':2},{'name':'transfer','value':'x','type':2}],action_id='102'))[:400])
I=lambda: cond(n,nm,7,'421','rowid','Record ID',2,'1',[ref(q,'Since when is a reservation broken off?',14,'102','id','id',12)])
E=cond(n,nm,7,'421',NOW_,'Reserving Now (Service)',2,'8'); D=cond(n,nm,7,'421',SINCE,'Reserving Since (Service)',6,'11',[ref(q,'Since when is a reservation broken off?',14,'102','limit','limit',12)])
b.set(n,{'filters':[{'spliceType':1,'conditions':[[I(),E]]},{'spliceType':2,'conditions':[[I(),D]]}]})
r=_wf.publish(s,L,True); print(r.get('isPublish'),r.get('processWarnings'))
d=copy.deepcopy(g.det[lp]); d['maxLoopCount']=int(sys.argv[1]) if len(sys.argv)>1 else 60
s.workflow_call('flowNode/saveNode',{'processId':U,'nodeId':lp,'flowNodeType':29,**{k:v for k,v in d.items() if k not in ('subProcessVariables','desc')}}); x=_fn.get_node_detail(s,U,lp,29); x=x.get('data',x); print('max',x['maxLoopCount'],'conditions',len(x['conditions'])); r=_wf.publish(s,U,True); print(r.get('isPublish'))
