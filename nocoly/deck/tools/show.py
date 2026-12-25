#!/usr/bin/env python3
"""Which version of the plug-in the pages of the Operation Deck show.
    python3 tools/show.py                         lists the pages and the version each one shows
    python3 tools/show.py <commit> [CRM Sales …]  shows this version on all pages, or on the named ones. To go back, name the version from before."""
import json, re, sys
from hap_cli.core.session import Session
APP, SHEET = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9', '6b2dfc3abb0a1fd6d9c6c27b'
s = Session.load('nocoly'); data = lambda r: r.get('data', r) if isinstance(r, dict) else r


def pages():
    v = data(s.api_call('Worksheet', 'GetWorksheetInfo', {'worksheetId': SHEET, 'getTemplate': False, 'getViews': True, 'appId': APP}))['views']
    return {x['name']: (x['viewId'], json.loads((x.get('advancedSetting') or {}).get('plugin_attachement_info') or '{}').get('CommitId', '')) for x in v if x.get('viewType') == 21}


now = pages()
if len(sys.argv) > 1:
    commit = sys.argv[1]; names = sys.argv[2:] or list(now); wrong = [n for n in names if n not in now]
    if not re.fullmatch('[0-9a-f]{24}', commit) or wrong: sys.exit(f'not a version: {commit}' if not wrong else f'no such page: {wrong}')
    info = json.dumps({'SourceType': 0, 'CommitId': commit}, separators=(',', ':'))
    for n in names:
        if now[n][1] == commit: continue
        s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': SHEET, 'viewId': now[n][0], 'name': n, 'viewType': 21, 'advancedSetting': {'plugin_attachement_info': info}, 'editAttrs': ['advancedSetting'], 'editAdKeys': ['plugin_attachement_info']})
        print(f'{n}: {now[n][1]} -> {commit}')
    now = pages(); bad = [n for n in names if now[n][1] != commit]
    if bad: sys.exit(f'not stored: {bad}')
for n, (i, c) in now.items(): print(f'{n:16} {c}')
