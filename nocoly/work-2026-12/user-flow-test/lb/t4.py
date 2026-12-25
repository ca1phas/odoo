from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
U=F['turn']; g=mk(U); gs=next(i for i,r in g.nodes.items() if r['type']==0)
if 'loop' not in F:
    r=_fn.add_node(s,U,29,gs,name='Until it is its turn',action_id='210',app_type=45); print(json.dumps(r,ensure_ascii=False)[:600]); g._read()
    F['loop']=next(i for i,r in g.nodes.items() if r['type']==29); sv()
g.show(); d=_fn.get_node_detail(s,U,F['loop'],29); d=d.get('data',d); print(json.dumps(_clean(d),ensure_ascii=False)[:2500])
