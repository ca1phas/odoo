"""E2E-NEW-B9: races on own records, by the same calls the buttons make.   python3 fixes/work/salesr_race.py po | order   then   race <kind> <seconds between>"""
import sys, threading; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *; from fixlib import _wf
from hap_cli.core import record as R
PO, POL, TRW = ws_id('Purchase Orders'), ws_id('Purchase Order Lines'), ws_id('Transfers'); B = dict(confirm='6b1fa991050e3b2a11d0b90c', pocancel='6b1fa991050e3b2a11d0b90e', validate='6ac5a9a7896787ba36308321', cancel='6ac5b0220e590eb436fe63a1')
P = f'{UAT}/tmp/salesr/race.json'; J = json.load(open(P)) if os.path.exists(P) else {}
def press(ws, btn, row): return _wf.start_process(s, ws, btn, [row])
def add(ws, vals):
    m = meta(ws); by = {c['controlName']: c for c in m}; rc = [{'controlId': by[k]['controlId'], 'type': by[k]['type'], 'value': json.dumps([{'sid': v}]) if by[k]['type'] == 29 else str(v), 'controlName': k, 'dot': by[k].get('dot') or 0} for k, v in vals.items()]
    r = s.api_call('Worksheet', 'AddWorksheetRow', {'worksheetId': ws, 'appId': APP, 'viewId': '', 'receiveControls': rc, 'rowStatus': 1, 'projectId': s.default_project_id if hasattr(s, 'default_project_id') else ''}); r = r.get('data', r); d = r.get('data', r) if isinstance(r, dict) else r; return d.get('rowid') if isinstance(d, dict) else d
def wait(f, secs=90, every=3):
    t = time.time()
    while time.time() - t < secs:
        v = f()
        if v: return v
        time.sleep(every)
def state(t): return rec('Transfers', t, ['Reference', 'Status', 'Stock Validation Message', 'Validation Started (Service)', 'Cancel Started (Service)'])
if __name__ == '__main__' and sys.argv[1] == 'po':
    dt = next(c for c in meta('Purchase Order Lines') if c['controlName'] == 'Display Type'); key = next(o['key'] for o in dt['options'] if o['value'] == 'Product'); J.setdefault('po', [])
    for n in range(int(sys.argv[2])):
        i = add(PO, {'Vendor': '60fcaf8c-f78a-43d5-a904-0eca0ce94c89', 'Vendor Reference': f'TEST 26DEC SALESR race {len(J["po"]) + 1}', 'Order Deadline': f'{now():%Y-%m-%d %H:%M}:00'})
        l = add(POL, {'Order Reference': i, 'Display Type': json.dumps([key]), 'Product': '124a66f8-f6f8-4a8c-888f-7a9bffa375cd', 'Quantity': 2, 'Unit Price': 90}); J['po'].append(dict(po=i, line=l)); say('made', i, l)
    time.sleep(12)
    for x in J['po']:
        if not x.get('receipt'): press(PO, B['confirm'], x['po'])
    for x in J['po']:
        if not x.get('receipt'):
            t = wait(lambda: rel('Purchase Orders', x['po'], 'Receipts', ['Reference'])); x['receipt'] = t[0][0] if t else ''; say(rec('Purchase Orders', x['po'], ['Order Reference', 'Status', 'Total']), wait(lambda: (lambda q: q if q.get('Status') == 'Ready' else None)(state(x['receipt'])), 60) if t else 'no receipt')
    json.dump(J, open(P, 'w'))
def st(t):
    r = s.api_call('Worksheet', 'GetRowDetail', {'worksheetId': TRW, 'rowId': t, 'getType': 1, 'appId': APP, 'getTemplate': False}); r = r.get('data', r); w = json.loads(r['rowData']); m = {c['controlId']: c for c in meta('Transfers')}
    return {n: nice(m[i], w.get(i)) for n, i in (('ref', T_REF), ('status', T_STATUS), ('message', T_MSG), ('validating', T_V), ('cancelling', '6b2ff82cbb0a1fd6d9c79216'))}
def parts(t):
    def rows(ws, field, tid, show):
        c = next(c for c in meta(ws) if c['controlName'] == field and c['type'] == 29); q = s.api_call('Worksheet', 'GetFilterRows', {'worksheetId': ws_id(ws), 'viewId': ws_id(ws), 'appId': APP, 'keyWords': '', 'pageIndex': 1, 'pageSize': 20, 'status': 1, 'searchType': 1, 'sortControls': [], 'filterControls': [{'controlId': c['controlId'], 'dataType': 29, 'spliceType': 1, 'filterType': 24, 'values': [tid], 'dynamicSource': []}]}); q = q.get('data', q); q = q.get('data', q) if isinstance(q, dict) else q
        return [tuple(nice(k, x.get(k['controlId'])) for k in meta(ws) if k['controlName'] in show and k['type'] in (6, 11, 31, 37, 53)) for x in q]
    return dict(operations=rows('Stock Moves', 'Transfer', t, ['Status', 'Quantity', 'Demand']), lines=rows('Stock Move Lines', 'Transfer', t, ['Status', 'Quantity']))
if __name__ == '__main__' and sys.argv[1] == 'race':      # race <po number in the list> po|button <seconds from Cancel to Validate; below 0: Validate first>
    x = J['po'][int(sys.argv[2]) - 1]; kind, d = sys.argv[3], float(sys.argv[4]); t = x['receipt']; say('before', st(t)); a = (PO, B['pocancel'], x['po']) if kind == 'po' else (TRW, B['cancel'], t); T0 = now()
    A = threading.Thread(target=lambda: (time.sleep(max(0, -d)), press(*a))); V = threading.Thread(target=lambda: (time.sleep(max(0, d)), press(TRW, B['validate'], t))); [q.start() for q in (A, V)]; [q.join() for q in (A, V)]
    time.sleep(50); say('after', st(t)); say('  ', parts(t)); say('   order', rec('Purchase Orders', x['po'], ['Status', 'Receipt Status']), rel('Purchase Orders', x['po'], 'Order Lines', ['Received Quantity', 'Received', 'Quantity Received'])); say('   since', f'{T0:%Y-%m-%d %H:%M:%S}')
if __name__ == '__main__' and sys.argv[1] == 'so':      # own sales orders like S01271 (customer and desk of E2E-SALES-14)
    src = [x for x in find('Orders', 'S01271', ['Number'], 5) if x[1]['Number'] == 'S01271'][0][0]; g = lambda ws, i: json.loads((lambda r: r.get('data', r))(s.api_call('Worksheet', 'GetRowDetail', {'worksheetId': ws_id(ws), 'rowId': i, 'getType': 1, 'appId': APP, 'getTemplate': False}))['rowData'])
    O = g('Orders', src); l0 = rel('Orders', src, 'Order Lines', ['Product'])[0][0]; L0 = g('Order Lines', l0); cid = lambda ws, n, t: next(c['controlId'] for c in meta(ws) if c['controlName'] == n and c['type'] == t)
    cust = json.loads(O[cid('Orders', 'Customer', 29)])[0]['sid']; prod = json.loads(L0[cid('Order Lines', 'Product', 29)])[0]['sid']; dt = json.loads(L0[cid('Order Lines', 'Display Type', 11)])[0]; sp = json.loads(O[cid('Orders', 'Salesperson', 26)])[0]['accountId']; J.setdefault('so', [])
    b = Sheet('Orders').button('Confirm')['btnId']
    for n in range(int(sys.argv[2])):
        i = add(ws_id('Orders'), {'Customer': cust, 'Customer Reference': f'TEST 26DEC SALESR race so {len(J["so"]) + 1}'}); l = add(ws_id('Order Lines'), {'Orders': i, 'Display Type': json.dumps([dt]), 'Product': prod, 'Quantity': 1}); J['so'].append(dict(so=i, line=l)); say('made', i)
    json.dump(J, open(P, 'w')); time.sleep(25)
    for x in J['so']:
        if not x.get('delivery'): press(ws_id('Orders'), b, x['so'])
    for x in J['so']:
        if not x.get('delivery'):
            t = wait(lambda: rel('Orders', x['so'], 'Deliveries', ['Reference']), 60); x['delivery'] = t[0][0] if t else ''; say(rec('Orders', x['so'], ['Number', 'Status', 'Total', 'Salesperson']), (wait(lambda: (lambda q: q if q.get('status') == 'Ready' else None)(st(x['delivery'])), 40) or st(x['delivery'])) if t else 'no delivery')
    json.dump(J, open(P, 'w'))
if __name__ == '__main__' and sys.argv[1] == 'raceso':      # raceso <number in the list> <seconds from Cancel to Validate>
    x = J['so'][int(sys.argv[2]) - 1]; d = float(sys.argv[3]); t = x['delivery']; say('before', st(t)); c = Sheet('Orders').button('Cancel')['btnId']; T0 = now()
    A = threading.Thread(target=lambda: (time.sleep(max(0, -d)), press(ws_id('Orders'), c, x['so']))); V = threading.Thread(target=lambda: (time.sleep(max(0, d)), press(TRW, B['validate'], t))); [q.start() for q in (A, V)]; [q.join() for q in (A, V)]
    time.sleep(45); say('after', st(t)); say('  ', parts(t)); say('   order', rec('Orders', x['so'], ['Number', 'Status', 'Delivery Status']), rel('Orders', x['so'], 'Order Lines', ['Quantity', 'Quantity Delivered'])[0][1])
