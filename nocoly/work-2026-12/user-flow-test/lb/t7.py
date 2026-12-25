from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
U=F['turn']; L=F['body']; b=mk(L)
if b.det[F['b6']].get('appType')!=102:
    _fn.delete_node(s,L,F['b6']); r=_fn.add_node(s,L,6,F['b5'],name='Then the waiting ends',action_id='2',app_id=L,app_type=102); b._read()
    F['b6']=next(i for i,r in b.nodes.items() if r['name']=='Then the waiting ends'); sv(); print(json.dumps(b.det[F['b6']],ensure_ascii=False)[:400])
b.set(F['b6'],{'appId':L,'appType':102,'selectNodeId':PAR,'actionId':'2','fields':[{'fieldId':'done','type':2,'enumDefault':0,'fieldValue':f"${F['b5']}-rowid$"}]})
print(json.dumps(b.det[F['b6']],ensure_ascii=False)[:700]); b.show()
for w in (L,U):
    r=subprocess.run(['hap','--profile','nocoly','workflow','validate',w,'-a',APP],capture_output=True,text=True); print(w,r.stdout[-300:],r.stderr[-200:])
