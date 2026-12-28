"""texts made before the change: '8 Mar 2027' -> 08/03/2027 (and the hours in Told as AM/PM), so that a request asked for before is not told once more as changed. No workflow starts on one of these fields (looked up 27 Dec).  [--go]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from masterr_rows import *; from hap_cli.core import record as _rec; import concurrent.futures as cf
FULL = 'January February March April May June July August September October November December'.split(); N = {m: i + 1 for i, m in enumerate(FULL)}; N.update({m[:3]: i + 1 for i, m in enumerate(FULL)})
P = re.compile(r'\b(\d{1,2}) (' + '|'.join(sorted(N, key=len, reverse=True)) + r') (20\d\d)\b'); H = re.compile(r'(\d\d/\d\d/20\d\d), (\d\d):(\d\d) to (\d\d):(\d\d)(?! [AP]M)')
ap = lambda h, m: f"{int(h) % 12 or 12:02d}:{m} {'AM' if int(h) % 24 < 12 else 'PM'}"
def new(t): t = P.sub(lambda m: f"{int(m[1]):02d}/{N[m[2]]:02d}/{m[3]}", t); return H.sub(lambda m: f"{m[1]}, {ap(m[2], m[3])} to {ap(m[4], m[5])}", t)
for sheet, field in (('Allocations', 'Carry-Over'), ('Time Off Balances', 'Balance'), ('Time Off', 'Told'), ('Time Off', 'Taken in Parts'), ('Employees', 'Ending Soon')):
    w = Sheet(sheet, 'MONTH-NAMES', 'masterr'); c = w.c(field); old = {r['rowid']: r[c['controlId']] for r in rows(w.id) if P.search(str(r.get(c['controlId']) or ''))}; ex = next(iter(old.values()), '')
    print(sheet, field, len(old), '|', ex[:110].replace('\n', ' / '), '->', new(ex)[:110].replace('\n', ' / '))
    if '--go' in sys.argv and old:
        w._backup('records.' + field.replace(' ', '-'), old)
        def one(i): r = _rec.update_record(s, w.id, i, [{'controlId': c['controlId'], 'type': c['type'], 'value': new(old[i])}], app_id=APP, check_rules=False, fill_defaults=False); return r.get('resultCode') == 1
        with cf.ThreadPoolExecutor(5) as x: ok = sum(x.map(one, old))
        now_ = {r['rowid']: r.get(c['controlId']) for r in rows(w.id)}; print('   written', ok, '· right when read again', sum(now_.get(i) == new(t) for i, t in old.items()))
        change_log(kind='records', id=w.id, name=sheet, finding='MONTH-NAMES', lane='masterr', steps=[field], what='only the form of the dates in this text', backup=f'{w.id}.records.{field}')
