"""read-only: steps of any workflow whose code writes a month by its name (from the dump, then live)"""
import sys, os, json, glob, base64, re; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *; from fixlib import _fn; import concurrent.futures as cf
W = {w['id']: w for w in json.load(open('snap/wfindex.json'))}; PAT = re.compile(r"Jan\W{1,5}Feb|January\W{1,5}February|toLocaleDateString|MMM", re.I); H = []
for f in glob.glob('health/wfd/*.json'):
    d = json.load(open(f))
    for i, x in d['det'].items():
        c = x.get('code')
        if c:
            try: c = base64.b64decode(c).decode()
            except Exception: pass
            if PAT.search(c): H.append((d['id'], i, d.get('name'), x.get('name')))
        elif re.search(r'MMM|Jan\W{1,5}Feb', json.dumps({k: v for k, v in x.items() if k in ('formulaValue', 'formatValue', 'fieldValue', 'sendContent', 'content')})): H.append((d['id'], i, d.get('name'), (x.get('name') or '') + ' (no code)'))
def live(h):
    try:
        d = _fn.get_node_detail(s, h[0], h[1], CODE); d = d.get('data', d); c = d.get('code') or ''
        try: c = base64.b64decode(c, validate=True).decode()
        except Exception: pass
        return h, c
    except Exception as e: return h, repr(e)[:80]
with cf.ThreadPoolExecutor(8) as ex: L = list(ex.map(live, H))
G = {}
for h, c in L:
    if PAT.search(c): G.setdefault(h[0], []).append((h[1], h[3], c))
json.dump(G, open('fixes/work/masterr_months.json', 'w'), ensure_ascii=False)
print(len(H), 'steps in the dump,', sum(map(len, G.values())), 'steps now, in', len(G), 'workflows')
for k, v in sorted(G.items(), key=lambda t: (W.get(t[0], {}).get('ws', ''), t[0])): print(k, W.get(k, {}).get('ws'), '›', W.get(k, {}).get('name', '')[:62], '|', [(n[:38], (re.search(r".{0,50}Jan\W{1,5}Feb.{0,0}", c, re.S) or [''])[0][-60:].replace('\n', ' ')) for _, n, c in v])
