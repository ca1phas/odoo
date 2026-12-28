"""read-only: a step's conditions, fields and sort in short lines: masterr_step.py <workflow> <part of a step name> [...]"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from masterr_look import *; from fixlib import _fn, _wf, _ws, _clean
NM = {}
def nm(ws, i):
    if ws and ws not in NM:
        try: NM[ws] = {c['controlId']: c['controlName'] for c in Sheet(ws).controls}
        except Exception: NM[ws] = {}
    return NM.get(ws, {}).get(i, i)
def conds(o, ind='   '):
    if isinstance(o, dict):
        if 'conditionId' in o: return [f"{o.get('filedValue')} [{o['conditionId']}] " + ', '.join(f"{v.get('nodeName') or ''}.{v.get('controlName') or ''}" if v.get('nodeId') else str((v.get('value') or {}).get('value') if isinstance(v.get('value'), dict) else v.get('value')) for v in o.get('conditionValues') or [])]
        return [x for k, v in o.items() if k != 'fields' for x in conds(v)]
    if isinstance(o, list): return [x for v in o for x in conds(v)]
    return []
if __name__ == '__main__':
    wid = sys.argv[1]; raw = _fn.get_nodes(s, wid); rowsx = [r for r in _fn.summarize_flow_nodes(raw, wid)['nodes'] if not r.get('detached')]
    for r in rowsx:
        if any(a.lower() in (r['name'] or '').lower() for a in sys.argv[2:]):
            d = _fn.get_node_detail(s, wid, r['id'], r['type']); d = d.get('data', d); ws = d.get('appId')
            print('==', r['name'], r['type_name'], d.get('actionId'), r['id'], 'ws', ws, 'exec', d.get('executeType'))
            for g in d.get('filters') or []: print('   group', g.get('spliceType'), [[conds(c)[0] for c in x] for x in g.get('conditions') or []])
            for k in ('conditions', 'operateCondition'):
                if d.get(k): print('  ', k, [[conds(c)[0] for c in x] for x in d[k]])
            for x in d.get('fields') or []:
                if x.get('fieldValue') or x.get('nodeId') or x.get('isClear'): print('   ', nm(ws, x['fieldId']), '=', str(x.get('fieldValue') or '')[:120], (x.get('nodeName') or '') + '.' + (x.get('fieldValueName') or '') if x.get('nodeId') else '', 'CLEAR' if x.get('isClear') else '')
            if d.get('sorts'): print('   sort', [(nm(ws, q['controlId']), q.get('isAsc')) for q in d['sorts']])
