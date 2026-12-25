#!/usr/bin/env python3
"""./coderefs.py [workflow ids]   code steps whose result is read by a later step but is not defined any more (default: every workflow changed by the repairs)"""
import json, re, sys, concurrent.futures as cf
from fixlib import s, FIX, HEAVY, wf_info
from fixlib import _fn
def det(w, r):
    for k in range(4):
        try: d = _fn.get_node_detail(s, w, r['id'], r['type']); return d.get('data', d) if isinstance(d, dict) else {}
        except Exception as e: err = e
    return {'unreadable': str(err)}
def broken(w):
    raw = _fn.get_nodes(s, w); rows = [r for r in _fn.summarize_flow_nodes(raw, w)['nodes'] if not r.get('detached')]
    ds = {r['id']: det(w, r) for r in rows}; out = []
    codes = {r['id']: ({c['controlId'] for c in ds[r['id']].get('controls') or []}, r['name'], ds[r['id']].get('code') or '') for r in rows if r['type'] == 14}
    for r in rows:
        d = {k: v for k, v in ds[r['id']].items() if k not in (HEAVY - {'formulaMap'}) | {'code', 'formulaMap'}}; t = json.dumps(d, ensure_ascii=False)
        refs = set(re.findall(r'\$([0-9a-f]{24})-([A-Za-z_][\w]*)\$', t))
        def walk(o):
            if isinstance(o, dict):
                n = o.get('nodeId')
                for f in ('controlId', 'fieldValueId', 'filedId'):
                    if n in codes and o.get(f): refs.add((n, o[f]))
                for v in o.values(): walk(v)
            elif isinstance(o, list): [walk(v) for v in o]
        walk(d)
        for n, c in refs:
            if n in codes and c not in codes[n][0] and c not in ('rowid',) and r['id'] != n: out.append((codes[n][1], n, c, r['name'], c in codes[n][2]))
    return w, out
if __name__ == '__main__':
    since = sys.argv[2] if sys.argv[1:2] == ['--since'] else ''      # ./coderefs.py --since "12-25 15:00": only what was changed since then
    ids = (sys.argv[1:] if not since else []) or sorted({o['id'] for o in map(json.loads, open(f'{FIX}/changes.jsonl', encoding='utf-8')) if o['kind'] in ('workflow', 'new workflow') and o['at'] >= since})
    with cf.ThreadPoolExecutor(10) as ex: res = list(ex.map(broken, ids))
    for w, o in res:
        if o: print(wf_info(w)['name'], w); [print('    code step', a, b, '| result', c, '| read by', d, '| still in the code' if e else '| NOT in the code') for a, b, c, d, e in o]
    print(len(ids), 'workflows read,', sum(bool(o) for _, o in res), 'with a broken reference')
