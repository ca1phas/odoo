#!/usr/bin/env python3
"""What a workflow told people on the screen (read-only): the browser of the test never shows these messages, the run history keeps them.
   ./told.py "<workflow name or id>" "<since YYYY-MM-DD HH:MM:SS, app time>" [word in the title of the run]      → JSON, oldest first: [{at, title, status, told: [text, …]}]"""
import json, os, sys
from hap_cli.core.session import Session
from hap_cli.core import instance as I
R = os.path.dirname(os.path.abspath(__file__)); q, since = sys.argv[1:3]; word = sys.argv[3] if len(sys.argv) > 3 else ''
W = json.load(open(f'{R}/snap/wfindex.json')); hit = [w['id'] for w in W if q in (w['id'], w['name'])]; pid = hit[0] if hit else q
s = Session.load('nocoly'); r = I.get_history_list(s, process_id=pid, page_index=1, page_size=30); rows = r.get('data') if isinstance(r, dict) else r
def texts(x):
    if isinstance(x, dict):
        for k, v in x.items():
            if k == 'opinion' and isinstance(v, str) and v.strip(): yield v.strip()
            else: yield from texts(v)
    elif isinstance(x, list):
        for v in x: yield from texts(v)
out = []
for x in rows or []:
    if x.get('createDate', '') < since or word not in (x.get('title') or ''): continue
    d = I.get_history_detail(s, x['id']); out.append(dict(at=x.get('createDate'), title=x.get('title'), status=x.get('status'), told=list(dict.fromkeys(texts(d.get('works') or [])))))
print(json.dumps(sorted(out, key=lambda o: o['at']), ensure_ascii=False))
