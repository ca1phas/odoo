from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P))
U=F['turn']; L=F['body']; lp=F['loop']; nm='Until it is its turn'
g=mk(U); d=g.det[lp]; print('conditions',json.dumps(d.get('conditions'),ensure_ascii=False)[:900])
gs=next(i for i,r in g.nodes.items() if r['type']==0)
def val():
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','validate',U,'-a',APP],capture_output=True,text=True); j=json.loads(r.stdout); j=j.get('data',j); return j.get('canPublish'),[(i.get('code'),i.get('message')) for i in j.get('issues') or []]
IDX='661cd0877daad676dc907b27'
def fld(i,v,t=2): return {'fieldId':i,'type':t,'enumDefault':0,'fieldValue':v}
base=dict(actionId='210',executeType=2,maxLoopCount=60,appId=L,appType=45,subProcessId=L)
C=[[cond(lp,nm,29,'210','done','done',2,'7',at=45)]]
tests={'no refs':([fld(IDX,'1',6),fld('transfer','x'),fld('run','y'),fld('done','')],C),
 'only transfer':([fld(IDX,'1',6),fld('transfer',f'${gs}-rowid$'),fld('run','y'),fld('done','')],C),
 'only run':([fld(IDX,'1',6),fld('transfer','x'),fld('run',f'${PAR}-run$'),fld('done','')],C)}
for k,(fs,c) in tests.items():
    g.set(lp,lambda d:(d.update(base,fields=fs,conditions=c))); print(k,val())
