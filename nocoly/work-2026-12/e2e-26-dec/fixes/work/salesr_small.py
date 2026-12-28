"""small ones.   python3 fixes/work/salesr_small.py card | mailfields | window"""
import sys; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
if 'card' in sys.argv:      # E2E-HR-B2
    w = Sheet('Time Off', 'E2E-HR-B2', 'salesr'); v = w.view('By Status'); T = '6b203231e65be97d24838fb4'; d = [x for x in v['displayControls'] if x != T]; i = 1 if d and w.c(d[0])['controlName'] == 'Employee' else 0
    w.save_view({**v, 'displayControls': d[:i] + [T] + d[i:]}, ['displayControls'], 'the cards show the Time Off Type')
if 'mailfields' in sys.argv:      # E2E-SALES-B5
    w = Sheet('Orders', 'E2E-SALES-B5', 'salesr'); have = {c['controlName']: c['controlId'] for c in w.controls}
    CUS, COM, NUM, REF, ST = (next(c['controlId'] for c in w.controls if c['controlName'] == n and c['type'] in t) for n, t in (('Customer', (29,)), ('Company', (29,)), ('Number', (33,)), ('Customer Reference', (2,)), ('Status', (11,))))
    p = Sheet('POS Orders'); m = next(c for c in p.controls if c['controlName'] == "Customer's email (Service)"); M = "Customer's Email (Service)"
    if M not in have:
        f = {k: copy.deepcopy(m[k]) for k in ('type', 'strDefault', 'fieldPermission', 'advancedSetting', 'size', 'sourceControlId', 'sourceControlType', 'enumDefault') if k in m}; f.update(controlName=M, alias='x_customer_email', row=9999, dataSource=f'${CUS}$', hint='The email address of the customer, for the window of Send.')
        w.add([f], "Hidden look-up: the customer's email address, for the window of Send"); time.sleep(4); w.load(); have = {c['controlName']: c['controlId'] for c in w.controls}
    src = lambda e: json.dumps({'type': 'mdfunction', 'expression': e, 'status': 1})
    TO = f'IF(ISBLANK(${have[M]}$),"The customer has no email address. Add one to the contact first.",CONCAT(${CUS}$,", ",${have[M]}$))'
    SUB = f'CONCAT(${COM}$,IF(OR(${ST}$=="Quotation",${ST}$=="Quotation Sent")," Quotation "," Order "),${NUM}$,IF(ISBLANK(${REF}$),"",CONCAT(" (",${REF}$,")")))'
    new = [dict(controlName=n, type=53, enumDefault2=2, fieldPermission='011', alias=a, row=9999, size=12, dataSource=src(e), advancedSetting={'sorttype': 'en'}, hint=h) for n, a, e, h in (('To', 'x_mail_to', TO, 'Who gets the email: the customer of the order.'), ('Subject', 'x_mail_subject', SUB, 'The subject of the email.')) if n not in have]
    if new: say(w.add(new, 'Shown in the window of Send: who gets the email, and its subject')); time.sleep(4); w.load()
    if '--again' in sys.argv:      # old records: a look-up and a function are worked out by a save that changes them
        w.change({M: {'strDefault': '10'}}, 'the look-up is worked out on the old orders too'); time.sleep(3); w.change({M: {'strDefault': '00'}}, 'the look-up is worked out on the old orders too'); time.sleep(3)
        w.change({'To': {'dataSource': src(f'CONCAT({TO},"")')}, 'Subject': {'dataSource': src(f'CONCAT({SUB},"")')}}, 'worked out on the old orders too')
if 'window' in sys.argv:
    w = Sheet('Orders', 'E2E-SALES-B5', 'salesr'); b = w.button('Send'); ids = {c['controlName']: c['controlId'] for c in w.controls if c['controlName'] in ('To', 'Subject')}; say(json.dumps(b.get('writeControls'))[:300])
    if '--go' in sys.argv and not any(x['controlId'] == ids['To'] for x in b['writeControls']):
        src_ = open('/home/user/odoo/nocoly/build/buttons.py').read(); i = src_.index('def ids('); j = src_.index('def save_look('); ns = {'re': re, 'copy': copy, 'json': json}; exec(src_[i:j], ns)
        json.dump(b, open(f'{FIX}/backup/button-Orders-Send-{now():%d%H%M%S}.json', 'w'), ensure_ascii=False); wc = [{'controlId': ids['To'], 'type': 1, 'defsource': ''}, {'controlId': ids['Subject'], 'type': 1, 'defsource': ''}] + copy.deepcopy(b['writeControls'])
        p = {k: b.get(k) for k in ('btnId', 'name', 'isAllView', 'relationControl', 'writeType', 'writeObject', 'clickType', 'showType', 'enableConfirm', 'verifyPwd', 'workflowType', 'isBatch', 'color', 'icon')}
        p.update(worksheetId=w.id, appId=APP, filters=[ns['cond'](x) for x in b.get('filters') or []], confirmMsg=b.get('confirmMsg') or '', sureName=b.get('sureName') or '', cancelName=b.get('cancelName') or '', workflowId=b.get('workflowId') or '', desc=(b.get('desc') or '').strip(), writeControls=wc, addRelationControlId=b.get('addRelationControl') or '', advancedSetting=b.get('advancedSetting') or {}, displayViews=b.get('displayViews') or [])
        s.api_call('Worksheet', 'SaveWorksheetBtn', p); a = w.button('Send'); moved = [k for k in set(a) | set(b) if k not in ('updateTime', 'updateAccountId', 'iconUrl') and (a.get(k) or '') != (b.get(k) or '')]; say('differs after saving:', moved, '| fields of the window:', [(w.c(x['controlId'])['controlName'], x['type']) for x in a['writeControls']])
        change_log(kind='button', id=b['btnId'], name='Orders › Send', finding='E2E-SALES-B5', lane='salesr', steps=moved, what='The window shows who gets the email and its subject')
if 'proforma' in sys.argv:      # the same gap in the window of Send Pro-Forma Invoice
    w = Sheet('Orders', 'E2E-SALES-B5', 'salesr'); have = {c['controlName']: c['controlId'] for c in w.controls}; N = 'Pro-Forma Subject'
    COM = next(c['controlId'] for c in w.controls if c['controlName'] == 'Company' and c['type'] == 29); e = f'CONCAT(${COM}$," Pro-Forma Invoice (Ref ",${have["Number"]}$,")")'; src = lambda x: json.dumps({'type': 'mdfunction', 'expression': x, 'status': 1})
    if N not in have:
        w.add([dict(controlName=N, type=53, enumDefault2=2, fieldPermission='011', alias='x_proforma_subject', row=9998, col=0, size=12, dataSource=src(e), advancedSetting={'sorttype': 'en'}, hint='The subject of the email.')], 'Shown in the window of Send Pro-Forma Invoice: the subject'); time.sleep(4); w.load(); have = {c['controlName']: c['controlId'] for c in w.controls}
        w.change({N: {'dataSource': src(f'CONCAT({e},"")')}}, 'worked out on the old orders too')
    b = w.button('Send Pro-Forma Invoice')
    if not any(x['controlId'] == have['To'] for x in b['writeControls']):
        src_ = open('/home/user/odoo/nocoly/build/buttons.py').read(); i = src_.index('def ids('); j = src_.index('def save_look('); ns = {'re': re, 'copy': copy, 'json': json}; exec(src_[i:j], ns)
        json.dump(b, open(f'{FIX}/backup/button-Orders-SendProForma-{now():%d%H%M%S}.json', 'w'), ensure_ascii=False); wc = [{'controlId': have['To'], 'type': 1, 'defsource': ''}, {'controlId': have[N], 'type': 1, 'defsource': ''}] + copy.deepcopy(b['writeControls'])
        p = {k: b.get(k) for k in ('btnId', 'name', 'isAllView', 'relationControl', 'writeType', 'writeObject', 'clickType', 'showType', 'enableConfirm', 'verifyPwd', 'workflowType', 'isBatch', 'color', 'icon')}
        p.update(worksheetId=w.id, appId=APP, filters=[ns['cond'](x) for x in b.get('filters') or []], confirmMsg=b.get('confirmMsg') or '', sureName=b.get('sureName') or '', cancelName=b.get('cancelName') or '', workflowId=b.get('workflowId') or '', desc=(b.get('desc') or '').strip(), writeControls=wc, addRelationControlId=b.get('addRelationControl') or '', advancedSetting=b.get('advancedSetting') or {}, displayViews=b.get('displayViews') or [])
        s.api_call('Worksheet', 'SaveWorksheetBtn', p); a = w.button('Send Pro-Forma Invoice'); moved = [k for k in set(a) | set(b) if k not in ('updateTime', 'updateAccountId', 'iconUrl') and (a.get(k) or '') != (b.get(k) or '')]; say('differs after saving:', moved, '| fields of the window:', [(w.c(x['controlId'])['controlName'], x['type']) for x in a['writeControls']])
        change_log(kind='button', id=b['btnId'], name='Orders › Send Pro-Forma Invoice', finding='E2E-SALES-B5', lane='salesr', steps=moved, what='The window shows who gets the email and its subject')
