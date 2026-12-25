#!/usr/bin/env python3
"""./views.py <commit id> [names…]   shows the commit in every view of the Operation Deck; a module without a view gets one (named like the module, settings of the view CRM)"""
import sys, json, copy, os, re
os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0, '.')
from fixlib import *
commit = sys.argv[1]; assert re.fullmatch('[0-9a-f]{24}', commit)
T = open('/tmp/claude-0/s/904649822862/scratchpad/deck/plugin/src/engine/targets.js', encoding='utf-8').read(); T = T[T.index('export const TILES'):]; T = T[:T.index('];')]
names = sys.argv[2:] or [m for m in re.findall(r"name: '([^']+)'", T)]
w = Sheet('Operation Deck', 'DECK', 'fixer'); info = json.dumps({'SourceType': 0, 'CommitId': commit}, separators=(',', ':'))
views = lambda: {v['name']: v for v in Sheet('Operation Deck', 'DECK', 'fixer').info['views']} if hasattr(w, 'info') else {}
base = w.view('CRM')
def have():
    d = s.api_call('Worksheet', 'GetWorksheetInfo', {'worksheetId': w.id, 'getTemplate': False, 'getViews': True, 'appId': APP}); d = d.get('data', d); return {v['name']: v for v in d['views']}
H = have(); print('views now:', list(H))
for n in names:
    if n in H:
        v = H[n]; old = (v.get('advancedSetting') or {}).get('plugin_attachement_info')
        if old == info: continue
        r = s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': w.id, 'viewId': v['viewId'], 'name': n, 'viewType': 21, 'advancedSetting': {'plugin_attachement_info': info}, 'editAttrs': ['advancedSetting'], 'editAdKeys': ['plugin_attachement_info']})
        change_log(kind='view', id=w.id, name='Operation Deck', finding='DECK', lane='main', what=f'{n} shows commit {commit}', before=old or '')
    else:
        r = s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': w.id, 'viewId': '', 'name': n, 'viewType': 21, 'pluginId': base['pluginId'], 'filters': [], 'advancedSetting': {**base['advancedSetting'], 'plugin_attachement_info': info}})
        r = r.get('data', r) if isinstance(r, dict) else r; ad = {**base['advancedSetting'], 'plugin_attachement_info': info}   # the first save drops the plug-in and its settings
        s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': w.id, 'viewId': r['viewId'], 'name': n, 'viewType': 21, 'pluginId': base['pluginId'], 'advancedSetting': ad, 'editAttrs': ['pluginId', 'advancedSetting', 'viewType'], 'editAdKeys': list(ad)})
        change_log(kind='new view', id=w.id, name='Operation Deck', finding='DECK', lane='main', what=f'page of the module {n}', before='')
H = have(); bad = [n for n in names if n not in H or H[n].get('viewType') != 21 or H[n].get('pluginId') != base['pluginId'] or H[n]['advancedSetting'].get('plugin_attachement_info') != info]
print('views after:', [(n, v['viewId']) for n, v in H.items()]); print('NOT AS WANTED:', bad) if bad else print('every page shows', commit)
