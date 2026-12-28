"""print a stored workflow briefly: mrpr_tree.py <id> [live]   steps in order, conditions and written fields"""
import json,sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn, _wf, _ws
OP={'1':'contains','2':'is','3':'starts','5':'not contains','6':'is not','7':'filled','8':'empty','9':'=','10':'!=','11':'<','12':'>','13':'<=','14':'>=','29':'ticked','30':'not ticked','31':'?31','32':'rel empty','33':'rel filled','36':'?36'}
def cv(v):
    return (str(v.get('controlName') or v.get('controlId') or '')+('@'+str(v.get('nodeName')) if v.get('nodeName') else '') if v.get('controlId') else json.dumps(v.get('value'),ensure_ascii=False)[:60])
def cond(cs): return ' OR '.join('('+' AND '.join(f"{c.get('nodeName') or ''}.{c.get('filedValue')} {OP.get(str(c.get('conditionId')),c.get('conditionId'))} {[cv(v) for v in c.get('conditionValues') or []] or ''}" for c in g)+')' for g in cs or [])
def brief(nm,t,a,x,names):
    o=[]
    for k in('operateCondition','conditions','operateConditions','filters'):
        v=x.get(k)
        if v and isinstance(v,list) and v and isinstance(v[0],list): o.append(k[:4]+': '+cond(v)[:700])
        elif v and k=='filters': o+=['find: '+cond(q.get('conditions'))[:900] for q in v]
    if x.get('processInputs') or x.get('subProcessVariables'): o.append('gives: '+json.dumps(x.get('processInputs') or x.get('subProcessVariables'),ensure_ascii=False)[:300])
    if x.get('selectNodeId'): o.append('on: '+str(names.get(x['selectNodeId'],x['selectNodeId'])))
    for f in x.get('fields') or []:
        val=('$'+str(names.get(f.get('nodeId'),f.get('nodeId')))+'.'+str(f.get('fieldValueName') or f.get('fieldValueId'))) if f.get('fieldValueId') else json.dumps(f.get('fieldValue'),ensure_ascii=False)
        o.append(f"   {f.get('fieldName') or f.get('alias') or f.get('fieldId')} = {str(val)[:160]}"+(' CLEAR' if f.get('isClear') else ''))
    return o
if __name__=='__main__':
    wid=sys.argv[1]; raw=_fn.get_nodes(s,wid); rows=[r for r in _fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]
    names={r['id']:r['name'] for r in rows}; only=sys.argv[2:]; i=wf_info(wid); print(i)
    for r in rows:
        if only and not any(o.lower() in (r['name'] or '').lower() or o==r['id'] for o in only): print('  '*r['depth']+'-',r['name'],r['id'],r['type_name'],r.get('action') or ''); continue
        d=_fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
        print('  '*r['depth']+'-',r['name'],r['id'],r['type_name'],r.get('action') or '')
        for l in brief(r['name'],r['type'],r.get('action'),d,names): print('  '*r['depth']+'     '+l)
