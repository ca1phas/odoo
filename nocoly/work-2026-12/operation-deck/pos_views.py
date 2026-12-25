#!/usr/bin/env python3
"""./pos_views.py <commit id>   the page Point of Sale (plug-in of Travis) in both places: Operation Deck (made when missing, after Sales) and POS System"""
import sys, json, os, re
os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0, '.')
from fixlib import *
commit = sys.argv[1]; assert re.fullmatch('[0-9a-f]{24}', commit); PL = '6aebdcdfec7a57863c7f6d32'; info = json.dumps({'SourceType': 0, 'CommitId': commit}, separators=(',', ':'))
def views(ws):
    d = s.api_call('Worksheet', 'GetWorksheetInfo', {'worksheetId': ws, 'getTemplate': False, 'getViews': True, 'appId': APP}); return d.get('data', d)['views']
POS, DECK = '6ae057d18b55cec05722b722', '6b2dfc3abb0a1fd6d9c6c27b'
old = next(v for v in views(POS) if v.get('pluginId') == PL); V = views(DECK)
if not any(v['name'] == 'Point of Sale' for v in V):
    r = s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': DECK, 'viewId': '', 'name': 'Point of Sale', 'viewType': 21, 'filters': []}); r = r.get('data', r)
    ad = {'plugin_attachement_info': info, 'navempty': '1', 'enablerules': '1'}   # the other settings of the old view belong to its worksheet and are refused here
    s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': DECK, 'viewId': r['viewId'], 'name': 'Point of Sale', 'viewType': 21, 'pluginId': PL, 'advancedSetting': ad, 'editAttrs': ['pluginId', 'advancedSetting', 'viewType'], 'editAdKeys': list(ad)})
    change_log(kind='new view', id=DECK, name='Operation Deck', finding='DECK', lane='main', what='page of the module Point of Sale: the plug-in of the worksheet POS System', before='')
V = views(DECK)
if [v['name'] for v in V][2:3] != ['Point of Sale']:
    n = [v['viewId'] for v in V if v['name'] != 'Point of Sale']; i = next(k for k, v in enumerate([v for v in V if v['name'] != 'Point of Sale']) if v['name'] == 'Sales'); n.insert(i + 1, next(v['viewId'] for v in V if v['name'] == 'Point of Sale'))
    s.api_call('Worksheet', 'SortWorksheetViews', {'appId': APP, 'worksheetId': DECK, 'viewIds': n})
for ws in (DECK, POS):
    v = next(x for x in views(ws) if x.get('pluginId') == PL)
    if v['advancedSetting'].get('plugin_attachement_info') != info:
        s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': ws, 'viewId': v['viewId'], 'name': v['name'], 'viewType': 21, 'advancedSetting': {'plugin_attachement_info': info}, 'editAttrs': ['advancedSetting'], 'editAdKeys': ['plugin_attachement_info']})
        change_log(kind='view', id=ws, name='Point of Sale', finding='DECK', lane='main', what=f'shows commit {commit}', before=v['advancedSetting'].get('plugin_attachement_info') or '')
    v = next(x for x in views(ws) if x.get('pluginId') == PL); print(ws, v['name'], v['viewId'], v['advancedSetting'].get('plugin_attachement_info'))
print([v['name'] for v in views(DECK)])
