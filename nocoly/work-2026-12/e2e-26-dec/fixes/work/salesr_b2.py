"""E2E-SALES-B2: when the status of an invoice changes, every order on it works out its Invoice Status again, by the workflow that does it for one order.   python3 fixes/work/salesr_b2.py [publish]"""
import sys; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *; from fixlib import _fn
W, ONE, OW = '6ab9fa1e94093ab76b2bc09e', '6ab2d2c0a2c872a5c14057fc', '6ab09897e43d174ab3752d7b'; A, B = 'The orders it bills', 'Each of them says what is to be invoiced'
f = Flow(W, 'E2E-SALES-B2', 'salesr')
try:
    st, sn = f.rows[0]['id'], f.rows[0]['name']; gate = [r for r in f.rows if r['type'] == PATH and r['name'] == 'Yes'][0]['id']
    old = [r['id'] for r in f.rows if r['depth'] >= f.nodes[gate]['depth'] and r['id'] != gate and r['type'] != PATH and r['name'] != 'Did the invoice come from an order?' and r['type'] != START]; say('old steps', len(old))
    n = f.add(gate, MANY, A, action='400', ws=OW); f.set(n, {'appId': OW, 'appType': 1, 'actionId': '400', 'executeType': 2, 'numberFieldValue': {'fieldValue': '100'}, 'filters': [{'spliceType': 1, 'conditions': [[cond(n, A, MANY, '400', '6ab2cbf2e43d174ab3cd77aa', 'Invoices', 29, '33', [ref(st, sn, 0, '', 'rowid', 'Record ID')], 2)]]}]})
    x = f.add(n, SUB, B, ws=OW); f.set(x, {'appId': OW, 'appType': 1, 'selectNodeId': n, 'executeType': 1, 'subProcessId': ONE, 'subProcessName': 'Orders: Invoice Status follows the order\'s own Status', 'nextExecute': True, 'fields': [], 'executeAllCount': 50000})
    for i in reversed([o for o in old if f.nodes[o]['type'] == BRANCH] or []): say('  remove', f.nodes[i]['name']); _fn.delete_node(s, W, i); f._read(); f.show(); break
    for i in reversed([o for o in old if o in f.nodes]):
        blob = json.dumps({k: d for k, d in f.det.items() if k != i})
        if i in blob: say('  still read:', f.nodes[i]['name'], [f.nodes[k]['name'] for k, d in f.det.items() if k != i and i in json.dumps(d)]); continue
        _fn.delete_node(s, W, i); f._read()
    f.show(); say(json.dumps({k: v for k, v in f.d(x).items() if k in ('executeType', 'subProcessId', 'subProcessName', 'selectNodeId')})); d = f.diff(quiet=True); say('differs:', list(d)); ok, t = f.check(); say('valid', ok, '' if ok else t[:500])
    if 'publish' in sys.argv and ok: f.publish(list(d), 'Every order on the invoice works out its Invoice Status again, not only the first one; done by the workflow that does it for one order, so an Upselling Opportunity that stands there already is not written again')
    else: f.drop()
except BaseException as e: say(repr(e)[:700]); f.drop(); raise
