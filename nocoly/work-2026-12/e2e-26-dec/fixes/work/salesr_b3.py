"""E2E-SALES-B3: an address chosen by hand on a new order stays, also when it is the customer itself.   python3 fixes/work/salesr_b3.py fields | events | flow [publish]"""
import sys, uuid; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *; from fixlib import _fn
F, L = 'E2E-SALES-B3', 'salesr'; w = Sheet('Orders', F, L)
D = {'Delivery Address': ('6ab0a141805aef703286cf85', 'Delivery Address by Hand (Service)', 'x_delivery_by_hand'), 'Invoice Address': ('6ab0a141805aef703286cf83', 'Invoice Address by Hand (Service)', 'x_invoice_by_hand')}
have = {c['controlName']: c['controlId'] for c in w.controls}
if 'fields' in sys.argv:
    tpl = w.c('Customer Reference') if 'Customer Reference' in have else None; l = []
    for k, (cid, n, al) in D.items():
        if n not in have: l.append(dict(controlName=n, type=2, fieldPermission='011', alias=al, row=9999, size=12, enumDefault=2, advancedSetting={'sorttype': 'en'}, hint=f'Filled on the form only: somebody chose the {k} by hand, so it stays as it is.'))
    if l:
        try: say(w.add(l, 'Hidden: was the address of the order chosen by hand on the form?'))
        except Stop as e: say('STOP', e)
    time.sleep(4); w.load(); say([(c['controlName'], c['controlId'], c.get('fieldPermission')) for c in w.controls if '(Service)' in c['controlName'] and 'by Hand' in c['controlName']])
if 'events' in sys.argv:
    def ev(flag, me): return json.dumps([{'eventId': str(uuid.uuid4()), 'eventType': '1', 'eventActions': [{'eventName': 'Chosen by hand', 'filters': [{'valueType': '1', 'dataSource': None, 'spliceType': '1', 'filterItems': [{'controlId': None, 'dataType': 1, 'spliceType': 2, 'filterType': 0, 'dateRange': 0, 'dateRangeType': 0, 'value': None, 'values': None, 'minValue': None, 'maxValue': None, 'isAsc': False, 'dynamicSource': None, 'advancedSetting': None, 'isGroup': True, 'groupFilters': [{'controlId': me, 'dataType': 29, 'spliceType': 1, 'filterType': 8, 'dateRange': 0, 'dateRangeType': 3, 'value': None, 'values': [], 'minValue': None, 'maxValue': None, 'isAsc': False, 'dynamicSource': [], 'advancedSetting': None, 'isGroup': False, 'groupFilters': None, 'emptyRule': None}], 'emptyRule': None}], 'advancedSetting': None}], 'actions': [{'actionType': '5', 'dataSource': None, 'message': None, 'actionItems': [{'controlId': flag, 'childControlIds': None, 'type': '', 'value': json.dumps([{'rcid': '', 'cid': '', 'staticValue': 'by hand', 'isAsync': False, 'type': 0}]), 'isAll': False}], 'advancedSetting': None, 'isAll': False}]}]}])
    w.change({cid: {'advancedSetting': {'custom_event': ev(have[n], cid)}} for k, (cid, n, al) in D.items()}, 'A form event notes that the address was chosen by hand')
if 'flow' in sys.argv:
    f = Flow('6b2ab55abecccd95cf9c6a8c', F, L)
    try:
        N = 'The order as it stands'; n = f.id(N); done = []
        for gate, kind in (('Does the order take the invoice address of the company?', 'Invoice Address'), ('Does the order take the delivery address of the company?', 'Delivery Address'), ('Does the order take the invoice address of the customer?', 'Invoice Address'), ('Does the order take the delivery address of the customer?', 'Delivery Address')):
            cid, flag, _ = D[kind]; g = f.id(gate); i = [r['id'] for r in f.rows].index(g); d0 = f.nodes[g]['depth']; p = None
            for r in f.rows[i + 1:]:
                if r['depth'] <= d0 and r['type'] != PATH: break
                if r['type'] == PATH and r['name'] == 'Yes' and r['depth'] == d0 + 1: p = r['id']; break
            old = f.d(p)['conditions']; assert len(old) == 2 and old[0][0]['filedId'] == cid and old[0][0]['conditionId'] == '9' and old[1][0]['filedId'] == cid, (gate, old)
            new = copy.deepcopy(old); new[0].append(cond(n, N, SEARCH, '406', have[flag], flag, 2, '8')); f.set(p, {'conditions': new}); done.append(p)
        d = f.diff(quiet=True); say('differs:', d); ok, t = f.check(); say('valid', ok, '' if ok else t[:500])
        got = [[(c['filedValue'], c['conditionId']) for c in gr] for p in done for gr in f.d(p)['conditions']]; say(got)
        if 'publish' in sys.argv and ok: f.publish(list(d), 'An address chosen by hand on the new form stays, also when it is the customer itself')
        else: f.drop()
    except BaseException as e: say(repr(e)[:700]); f.drop(); raise
