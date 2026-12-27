"""E2E-MRP-B3: after somebody was told that less is needed, the operation counts what is needed now (as it does when the request for quotation is lowered at once)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
WID, NAME = '6b2cc694ffa867db9105f652', 'So much is still needed'
f = Flow(WID, 'E2E-MRP-B3', lane='masterr')
try:
    old = f.d('So much is ordered now'); oid = f.id('So much is ordered now')
    nid = f.add('Less is needed than ordered', MANY, NAME, action='412', ws=old['appId'])
    cfg = json.loads(json.dumps({k: old[k] for k in ('appId', 'appType', 'actionId', 'filters', 'fields', 'numberFieldValue') if k in old}).replace(oid, nid).replace('"So much is ordered now"', json.dumps(NAME)))
    f.set(nid, cfg); d = f.d(nid)
    say(json.dumps([[(c['filedValue'], c['conditionId'], [(v.get('nodeName'), v.get('controlName')) for v in c['conditionValues']]) for c in g] for x in d['filters'] for g in x['conditions']]), [(x['fieldId'], x['fieldValue']) for x in d['fields']], d['actionId'], d['appId'])
    f.show()
    if '--go' in sys.argv: f.publish([NAME], 'After the notice that less is needed, the operation counts what is needed now, so a later message and a later rise start from there')
    else: f.drop()
except BaseException: f.drop(); raise
