#!/usr/bin/env python3
"""Reads the worksheets of EMS (fields, options, buttons) into ./snap for tools/resolve.mjs. It only reads.
    python3 tools/snap.py        needs hap-cli and the profile `nocoly`; then: node tools/resolve.mjs --snap snap"""
import concurrent.futures as cf, json, os, time
from hap_cli.core.session import Session
APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'snap')
s = Session.load('nocoly'); data = lambda r: r.get('data', r) if isinstance(r, dict) else r
os.makedirs(os.path.join(OUT, 'ws'), exist_ok=True); menu = []


def walk(sections, top=''):
    for x in sections or []:
        for w in x.get('workSheetInfo') or []:
            if w.get('type') in (0, 1): menu.append(dict(id=w['workSheetId'], name=w['workSheetName'], type=w['type'], section=top or x.get('name', ''), child=x.get('name', '') if top else ''))
        walk(x.get('childSections'), top or x.get('name', ''))


def one(m):
    for k in range(4):
        try:
            info = data(s.api_call('Worksheet', 'GetWorksheetInfo', {'worksheetId': m['id'], 'getTemplate': True, 'getViews': True, 'getRules': True, 'getSwitchPermit': True, 'appId': APP}))
            json.dump(dict(menu=m, info=info, btns=data(s.api_call('Worksheet', 'GetWorksheetBtns', {'worksheetId': m['id'], 'appId': APP}))), open(os.path.join(OUT, 'ws', m['id'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False); return ''
        except Exception as e: err = f"{m['name']}: {str(e)[:150]}"; time.sleep(1 + k)
    return err


walk(data(s.api_call('HomeApp', 'GetApp', {'appId': APP, 'getSection': True}))['sections'])
json.dump(menu, open(os.path.join(OUT, 'menu.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
with cf.ThreadPoolExecutor(8) as ex: bad = [x for x in ex.map(one, [m for m in menu if m['type'] == 0]) if x]
print('worksheets', sum(m['type'] == 0 for m in menu), 'not read', bad or 'none')
raise SystemExit(bool(bad))
