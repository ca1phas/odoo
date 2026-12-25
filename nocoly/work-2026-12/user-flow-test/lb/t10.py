from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P))
U=F['turn']; L=F['body']; lp=F['loop']; nm='Until it is its turn'
g=mk(U); gs=next(i for i,r in g.nodes.items() if r['type']==0)
def val():
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','validate',U,'-a',APP],capture_output=True,text=True); j=json.loads(r.stdout); j=j.get('data',j); return j.get('canPublish'),[(i.get('code'),i.get('message')) for i in j.get('issues') or []]
IDX='661cd0877daad676dc907b27'
def fld(i,v,t=2): return {'fieldId':i,'type':t,'enumDefault':0,'fieldValue':v}
C=[[cond(lp,nm,29,'210','done','done',2,'7',at=45)]]
d=dict(processId=U,nodeId=lp,flowNodeType=29,name=nm,actionId='210',executeType=2,maxLoopCount=60,appId=L,appType=45,subProcessId=L,fields=[fld(IDX,'1',6),fld('transfer',f'${gs}-rowid$'),fld('run',f'${PAR}-run$'),fld('done','')],conditions=C)
for k in ({},{'operateCondition':C}):
    r=s.workflow_call('flowNode/saveNode',{**d,**k}); x=_fn.get_node_detail(s,U,lp,29); x=x.get('data',x); print(list(k),str(r)[:120],'| stored',json.dumps(x.get('conditions'),ensure_ascii=False)[:400],x.get('executeType'),x.get('maxLoopCount'),val())
    if x.get('conditions'): break
