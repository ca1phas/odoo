"""Read-only: how every active record-event workflow of a worksheet starts: event, fields, condition, first steps, last published by whom."""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34'); sys.argv=[sys.argv[0]]+sys.argv[1:]
import rd; from rd import *; from rd import _fn,_wf
W=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/snap/wfindex.json')); ws=sys.argv[1]; ids=sys.argv[2].split(',') if len(sys.argv)>2 else None
for w in W:
    if (ids and w['id'] not in ids) or (not ids and (w['ws']!=ws or not w['on'] or w['kind']!='record event')): continue
    raw=_fn.get_nodes(s,w['id']); rows=[r for r in _fn.summarize_flow_nodes(raw,w['id'])['nodes'] if not r.get('detached')]; st=rows[0]
    d=_fn.get_node_detail(s,w['id'],st['id'],0); d=d.get('data',d); names(d); rd.NOD={st['id']:'T'}
    if not d.get('triggerId'): continue
    h=[v for v in (_wf.get_version_history(s,w['id'],1,3) or []) if v['id']!=w['id']]
    print(f"{w['id']} {w['name']} | ev {d.get('triggerId')} | {[NM.get(x,x) for x in d.get('assignFieldIds') or []] or 'ANY FIELD'} | {cond2(d.get('operateCondition'))} | {len(rows)} steps: {', '.join((r['name'] or '')[:34]+'('+r['type_name'][:9]+')' for r in rows[1:4])} | {(h[0]['publisher'] or {}).get('fullName','')[:14] if h else ''}")
