#!/usr/bin/env python3
"""The view Point of Sale of the Operation Deck: from the plug-in of the worksheet POS System to the deck's own. ./pos_switch.py <commit> | back"""
import sys, json, os, re
os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0, '.')
from fixlib import *
DECK, V = '6b2dfc3abb0a1fd6d9c6c27b', '6b2e343fbb0a1fd6d9c6ebf5'; NEW, OLD = '6b2dfcac234ba14d93baa0b3', '6aebdcdfec7a57863c7f6d32'
def views():
    d = s.api_call('Worksheet', 'GetWorksheetInfo', {'worksheetId': DECK, 'getTemplate': False, 'getViews': True, 'appId': APP}); return {v['viewId']: v for v in d.get('data', d)['views']}
H = views(); v = H[V]; crm = next(x for x in H.values() if x['name'] == 'CRM'); assert v['name'] == 'Point of Sale'
if sys.argv[1] == 'back': pl, info = OLD, json.dumps({'SourceType': 0, 'CommitId': '6b2e071fd6740cf1110e0a63'}, separators=(',', ':')); ad = {'plugin_attachement_info': info, 'navempty': '1', 'enablerules': '1'}
else: pl, info = NEW, json.dumps({'SourceType': 0, 'CommitId': sys.argv[1]}, separators=(',', ':')); ad = {**crm['advancedSetting'], 'plugin_attachement_info': info}
json.dump(v, open(f'fixes/backup/view-pos-deck-{int(time.time())}.json', 'w'), ensure_ascii=False)
s.api_call('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': DECK, 'viewId': V, 'name': 'Point of Sale', 'viewType': 21, 'pluginId': pl, 'advancedSetting': ad, 'editAttrs': ['pluginId', 'advancedSetting', 'viewType'], 'editAdKeys': list(ad)})
n = views(); g = n[V]; assert g['pluginId'] == pl and g['advancedSetting'].get('plugin_attachement_info') == info, g
change_log(kind='view', id=DECK, name='Operation Deck', finding='DECK', lane='main', what=f'Point of Sale: plug-in {pl}, {info}', before=f"plug-in {v['pluginId']}, {v['advancedSetting'].get('plugin_attachement_info')}")
print('Point of Sale now', pl, g['advancedSetting']); print([x['name'] for x in n.values()], 'others untouched:', all(n[k] == H[k] for k in H if k != V))
