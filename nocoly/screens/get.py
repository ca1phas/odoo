#!/usr/bin/env python3
"""Copies the code of every own screen of EMS (custom fields, type 54) into this folder. It only reads EMS.
    python3 nocoly/screens/get.py          writes <worksheet>.<field>.jsx and says which ones changed. Needs hap-cli and the profile `nocoly`."""
import concurrent.futures as cf, os, re, time
from hap_cli.core.session import Session
APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; HERE = os.path.dirname(os.path.abspath(__file__)); s = Session.load('nocoly')
data = lambda r: r.get('data', r) if isinstance(r, dict) else r
slug = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
sheets = {}


def walk(sections):
    for x in sections or []:
        for w in x.get('workSheetInfo') or []:
            if w.get('type') == 0: sheets[w['workSheetId']] = w['workSheetName']
        walk(x.get('childSections'))


def screens(ws):
    for k in range(4):
        try: return [(sheets[ws], c['controlName'], c['controlId'], (c.get('advancedSetting') or {}).get('custom_js') or '') for c in data(s.api_call('Worksheet', 'GetWorksheetControls', {'worksheetId': ws, 'getRelationSearch': False, 'resultType': 3}))['controls'] if c['type'] == 54]
        except Exception as e: err = e; time.sleep(1 + k)
    raise err


walk(data(s.api_call('HomeApp', 'GetApp', {'appId': APP, 'getSection': True}))['sections']); seen = set()
with cf.ThreadPoolExecutor(8) as ex: found = [x for l in ex.map(screens, sheets) for x in l]
for sheet, field, i, code in sorted(found):
    name = f'{slug(sheet)}.{slug(field)}.jsx'; path = os.path.join(HERE, name); seen.add(name); old = open(path, encoding='utf-8', newline='').read() if os.path.exists(path) else None
    if old != code: open(path, 'w', encoding='utf-8', newline='').write(code)
    print(f"{'new' if old is None else 'as before' if old == code else 'CHANGED':10} {name:52} {len(code):7} characters   field {i}")
for f in sorted(os.listdir(HERE)):
    if f.endswith('.jsx') and f not in seen: print('not in EMS any more:', f)
