# peek.py <wid> [step part ...]: compact conditions/fields without locking
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
import fixlib as X, json, concurrent.futures as cf
wid=sys.argv[1]; want=[w.lower() for w in sys.argv[2:]]
raw=X._fn.get_nodes(X.s,wid); rows=[r for r in X._fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]; nm={r['id']:r['name'] for r in rows}
def val(v): return [ (nm.get(x.get('nodeId'),x.get('nodeId') or '')+'.'+str(x.get('controlName') or x.get('controlId') or '')) if x.get('nodeId') else str((x.get('value') or {}).get('value') if isinstance(x.get('value'),dict) else x.get('value')) for x in v or []]
def conds(cs): return ' OR '.join('('+' AND '.join(f"{nm.get(c['nodeId'],'')+':' if c.get('nodeId') else ''}{c.get('filedValue')}[{c.get('filedTypeId')}] #{c.get('conditionId')} {val(c.get('conditionValues'))}" for c in g)+')' for g in cs or [])
if not want: print(X.wf_info(wid)); 
for r in rows:
    if not want: print('  '*r['depth']+'-',r['name'],r['type_name'],r.get('action') or '',r['id']); 
    if want and not any(w in (r['name'] or '').lower() or w==r['id'] for w in want): continue
    if not want: continue
    d=X._fn.get_node_detail(X.s,wid,r['id'],r['type']); d=d.get('data',d)
    print('##',r['name'],r['type_name'],r['id'],'sel=',nm.get(d.get('selectNodeId'),d.get('selectNodeId')),'ws=',d.get('appId'),'exec=',d.get('executeType'),'n=',d.get('numberFieldValue') or d.get('number'))
    for f in d.get('filters') or []: print('   filter splice',f.get('spliceType'),conds(f.get('conditions')))
    if d.get('conditions'): print('   cond',conds(d['conditions']))
    if d.get('operateCondition'): print('   op',conds(d['operateCondition']))
    for f in d.get('fields') or []: print('   =',f.get('fieldName') or f.get('fieldId'),f.get('fieldId'),'<-',f.get('fieldValue') or (nm.get(f.get('nodeId'),f.get('nodeId'))+'.'+str(f.get('fieldValueName') or f.get('fieldValueId'))),'CLEAR' if f.get('isClear') else '')
    if r['type']==X.CODE or d.get('inputDatas'): 
        for i in d.get('inputDatas') or []: print('   in',i['name'],'<-',i['value'])
    if d.get('formulaValue') or d.get('fieldValue'): print('   f:',d.get('formulaValue'),d.get('fieldValue'))
    if d.get('subProcessId'): print('   sub',d.get('subProcessId'),d.get('subProcessName'))
