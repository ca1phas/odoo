"""short view of a workflow: start conditions, branch conditions and written fields.  projectr_wfx.py <id> [word in the step name]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn,_wf
wid=sys.argv[1]; q=(sys.argv[2] if len(sys.argv)>2 else '').lower(); I={x['id']:x['name'] for x in json.load(open('snap/wfindex.json'))}
rows=[r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes'] if not r.get('detached')]
def val(v): 
    v=v.get('value') if isinstance(v.get('value'),(str,int)) else (v.get('value') or {}).get('value') or v.get('controlName') or v.get('controlId') or ''
    return str(v)[:40]
def con(cs): return ' OR '.join(' & '.join(f"{c.get('filedValue')} [{c.get('conditionId')}] {'/'.join((x.get('nodeName','') and x['nodeName'][:22]+'.'+str(x.get('controlName') or '')[:22]) or val(x) for x in c.get('conditionValues') or [])}" for c in g) for g in cs or [])
for r in rows:
    if q and q not in r['name'].lower(): continue
    d=_fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d); t='  '*r['depth']+r['name'][:70]+' ('+r['type_name']+(' '+str(r['action']) if r.get('action') else '')+')'
    if r['type']==START: say(t,'| trigger',d.get('triggerId'),'| fields',[next((c['controlName'] for c in d.get('controls') or [] if c['controlId']==f),f) for f in d.get('assignFieldIds') or []],'|',con(d.get('operateCondition')))
    elif r['type']==PATH: say(t,'|',con(d.get('conditions')))
    elif r['type']==SUB: say(t,'| calls',d.get('subProcessId') or d.get('processId') or '',(d.get('subProcessName') or d.get('processName') or I.get(d.get('subProcessId'),''))[:80],'|',json.dumps([{k:str(v)[:60] for k,v in x.items() if k in('fieldId','fieldName','fieldValue','fieldValueName','nodeName')} for x in d.get('fields') or []],ensure_ascii=False)[:500])
    elif d.get('fields'): say(t,'|','; '.join(f"{x.get('fieldName') or x.get('alias') or x['fieldId'][-6:]}={'(empty)' if x.get('isClear') else (x.get('fieldValue') or (x.get('nodeName') or '')+'.'+(x.get('fieldValueName') or ''))[:46]}" for x in d['fields'])[:700])
    elif d.get('filters'): say(t,'|',' || '.join(con(f.get('conditions')) for f in d['filters'])[:400])
    else: say(t)
