from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
U=F['turn']; L=F['body']; g=mk(U); b=mk(L); gs=next(i for i,r in g.nodes.items() if r['type']==0)
b.set(F['b6'],{'appId':L,'appType':102,'selectNodeId':PAR,'actionId':'2','fields':[{'fieldId':'done','type':2,'enumDefault':0,'fieldValue':f"${F['b5']}-rowid$"}]})
print(json.dumps(b.det[F['b6']],ensure_ascii=False)[:700])
IDX='661cd0877daad676dc907b27'; lp=F['loop']; nm='Until it is its turn'
def fld(i,v,t=2): return {'fieldId':i,'type':t,'enumDefault':0,'fieldValue':v}
g.set(lp,lambda d:(d.update(actionId='210',executeType=2,maxLoopCount=int(sys.argv[1]) if len(sys.argv)>1 else 60,appId=L,appType=45,subProcessId=L,
  fields=[fld(IDX,'1',6),fld('transfer',f'${gs}-rowid$'),fld('run',f'${PAR}-run$'),fld('done','')],
  conditions=[[cond(lp,nm,29,'210','done','done',2,'7',at=45)]])))
print(json.dumps({k:v for k,v in g.det[lp].items() if k!='subProcessVariables'},ensure_ascii=False)[:2600])
for w in (L,U):
    r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(w,r.stdout[-300:],r.stderr[-200:])
