"""read-only: which steps of any workflow name a thing (worksheet, field, workflow id): masterr_who.py <id> [<id2> …] (all of them in one step)"""
import sys, json, glob
ids = sys.argv[1:]
for f in sorted(glob.glob('health/wfd/*.json')):
    d = json.load(open(f))
    for i, n in d['nodes'].items():
        t = json.dumps([n, d['det'].get(i)], ensure_ascii=False)
        if all(x in t for x in ids): print(d['id'], (d.get('name') or '')[:70], '|', (n.get('name') or '')[:60], '| type', n.get('typeId'), n.get('actionId') or '', n.get('appId') or '')
