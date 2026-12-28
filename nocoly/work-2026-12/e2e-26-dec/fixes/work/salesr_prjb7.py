"""E2E-PRJ-B7: on the page Project Margins a vendor's refund lowers the costs and a customer's credit note lowers the revenue, as on the project itself.
   python3 fixes/work/salesr_prjb7.py fields | charts | kinds | look      [--go]"""
import sys; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *; from hap_cli.core import chart
F, L = 'E2E-PRJ-B7', 'salesr'; AMT, CAT, CR, DB = '6b20095da62994a5e39a410b', '6b20095da62994a5e39a4116', '6b20095da62994a5e39a4119', '6b20095da62994a5e39a4118'; GO = '--go' in sys.argv
w = Sheet('Analytic Lines', F, L); REV, COST = 'Revenue for projects (Service)', 'Costs for projects (Service)'
EX = {REV: f'IF(${CAT}$=="Customer Invoice",SUM(${AMT}$),IF(${CAT}$=="Vendor Bill",0,IF(SUM(${AMT}$)>0,SUM(${AMT}$),0)))', COST: f'IF(${CAT}$=="Vendor Bill",0-SUM(${AMT}$),IF(${CAT}$=="Customer Invoice",0,IF(SUM(${AMT}$)<0,0-SUM(${AMT}$),0)))'}
HINT = {REV: "What this line adds to the revenue of its project. A credit note to a customer lowers it; a vendor's refund does not count here.", COST: "What this line adds to the costs of its project. A vendor's refund lowers them; a credit note to a customer does not count here."}
src = lambda e: json.dumps({'type': 'mdfunction', 'expression': e, 'status': 1})
have = {c['controlName']: c for c in w.controls}
if 'fields' in sys.argv:
    new = [dict(controlName=n, type=53, enumDefault2=6, dot=2, dataSource=src(EX[n]), fieldPermission='011', alias=a, row=9999, size=6, advancedSetting={'sorttype': 'en', 'prefix': 'RM'}, hint=HINT[n]) for n, a in ((REV, 'x_project_revenue'), (COST, 'x_project_cost')) if n not in have]
    if new: say(w.add(new, 'Hidden: how much a line adds to the revenue and to the costs of its project; refunds and credit notes lower their own side')); time.sleep(4); w.load()
    w.change({n: {'dataSource': src(EX[n] + '+0')} for n in (REV, COST)}, 'worked out on the old lines too')
if 'charts' in sys.argv:
    ids = {c['controlName']: c['controlId'] for c in w.controls}; cut = lambda d: {k: v for k, v in d.items() if k not in ('controls', 'account', 'updateDate', 'lastModified')}
    for i in ('6b2b7c26edbe0c4353970266', '6b2b7c2754f0997e19fcdbac', '6b2b7c2a54f0997e19fcdbad'):
        r = chart.get_chart(s, i); old = r.get('data', r); json.dump(old, open(f'{FIX}/backup/chart.{i}.json', 'w'), ensure_ascii=False) if GO else None; y = copy.deepcopy(old['yaxisList'])
        for a in y:
            if a['controlId'] in (CR, DB): n = REV if a['controlId'] == CR else COST; a.update(controlId=ids[n], controlName=n, controlType=6, dataSource=''); say('  ', old['name'], {k: a.get(k) for k in ('controlId', 'controlName', 'rename', 'controlType', 'normType')})
        if GO:
            chart.update_chart(s, report_id=i, app_id=old['appId'], worksheet_id=old['appId'], owner_app_id=APP, name=old['name'], report_type=old['reportType'], extra={'yaxisList': y}); r = chart.get_chart(s, i); new = r.get('data', r); say('  now', _d if (_d := [k for k in cut(old) if cut(old)[k] != cut(new).get(k)]) else 'nothing changed')
            change_log(kind='chart', id=i, name='Project Margins > ' + old['name'], finding=F, lane=L, what='refunds of vendors lower the costs, credit notes the revenue', backup=f'chart.{i}.json')
if 'look' in sys.argv:
    for i in ('6b2b7c26edbe0c4353970266',): r = chart.get_chart(s, i); say(json.dumps((r.get('data', r))['yaxisList'], ensure_ascii=False)[:900])
if 'kinds' in sys.argv:
    f = Flow('6b2b7b93fde3866cd8015cd1', F, L); T = [r['name'] for r in f.rows if r['type'] == CODE]; say('code steps', T)
    try:
        A = "if (num(input.amount) >= 0 && num(input.quantity) >= 0) {"
        B = "// A refund of a vendor lowers what was bought, and a credit note lowers what was sold: they stay with the kind of their document (Projects: Revenue and Costs do the same).\nvar bought = says(input.category, 'vendor'), sold = says(input.category, 'customer');\nif (!bought && (sold || num(input.amount) >= 0 && num(input.quantity) >= 0)) {"
        C0 = "else name = says(input.category, 'vendor') ? 'Vendor Bills' : 'Other Costs';"; done = []
        for n in T:
            c = f.code(n)
            if A not in c: say('  other code:', n); continue
            assert c.count(A) == 1 and c.count(C0) == 1
            def ch(d, c=c):
                d['code'] = c.replace(A, B).replace(C0, "else name = bought ? 'Vendor Bills' : 'Other Costs';")
                for i in d['inputDatas']:
                    if i['name'] == 'words': j = json.loads(i['value']); j['customer'] = ['5cb7661a-78be-43e1-a925-d52806b6b268', 'Customer Invoice']; i['value'] = json.dumps(j, separators=(',', ':'))
            f.set(n, ch); d = f.d(n); v = {i['name']: i['value'] for i in d['inputDatas'] if i['name'] in ('kinds', 'words')}; f.results(n, {**v, 'amount': '300', 'quantity': '1', 'category': 'Vendor Bill', 'bought': '["x"]', 'type': '["Service"]'}); done.append(n)
            if n == T[0]:
                import subprocess, itertools; new = f.code(n); K = {b: a for a, b in json.loads(v['kinds']).items()}
                for amt, cat, bo, ex in (('300', 'Vendor Bill', '["x"]', ''), ('300', 'Vendor Bill', '', ''), ('-300', 'Vendor Bill', '["x"]', ''), ('-300', 'Vendor Bill', '', 'e'), ('300', 'Vendor Bill', '', 'e'), ('500', 'Customer Invoice', '', ''), ('-500', 'Customer Invoice', '', ''), ('40', 'Other', '', ''), ('-40', 'Other', '', '')):
                    i = {**v, 'amount': amt, 'quantity': '1' if amt[0] != '-' else '-1', 'category': cat, 'bought': bo, 'expense': ex, 'type': '["Service"]', 'policy': '["Ordered quantities"]'}; out = []
                    for k in (c, new): r = subprocess.run(['node', '-e', 'var input=' + json.dumps(i) + ',output;(function(){' + k + '\n})();console.log(output.kind)'], capture_output=True, text=True); out.append(K.get(r.stdout.strip(), r.stderr[:120]))
                    say('   ', amt, cat, 'purchase' if bo else '', 'expense' if ex else '', '| before:', out[0], '| now:', out[1])
        d = f.diff(quiet=True); say('differs:', list(d)); ok, t = f.check(); say('valid', ok, '' if ok else t[:400])
        if GO and ok: f.publish(done, "A vendor's refund stays with what was bought and a credit note with what was sold, instead of counting as revenue and as other costs")
        else: f.drop()
    except BaseException as e: say(repr(e)[:600]); f.drop(); raise
