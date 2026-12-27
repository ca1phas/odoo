"""read-only: steps of workflows, one line each; with -d <part of a step name> its settings, short"""
import sys, json, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *; from fixlib import _fn, _wf, _ws, _clean, _menu, _canon, _keys
def look(wid, names=(), codes=False):
    i = wf_info(wid); raw = _fn.get_nodes(s, wid); rows = [r for r in _fn.summarize_flow_nodes(raw, wid)['nodes'] if not r.get('detached')]
    print(f"== {i['name']} {wid} on={i['on']} status={i['status']} last={i['last']} by={i['by']} v={i['version']}")
    for r in rows:
        hit = [n for n in names if n.lower() in (r['name'] or '').lower()]
        if not names or hit: print('  ' * r['depth'] + f"- {r['name']} ({r['type_name']}{' ' + str(r['action']) if r.get('action') else ''}) {r['id']}")
        if hit:
            d = _fn.get_node_detail(s, wid, r['id'], r['type']); d = _clean(d.get('data', d))
            if d.get('code'):
                import base64
                try: c = base64.b64decode(d['code']).decode()
                except Exception: c = d['code']
                d.pop('code'); print('   inputs', json.dumps([{k: x.get(k) for k in ('name', 'value', 'nodeId', 'fieldValueId')} for x in d.get('inputDatas') or []], ensure_ascii=False)[:2500]); print('   CODE\n' + c); continue
            print('   ', json.dumps({k: v for k, v in d.items() if v not in (None, '', [], {}, False)}, ensure_ascii=False)[:3000])
if __name__ == '__main__': look(sys.argv[1], sys.argv[2:])
