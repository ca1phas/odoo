"""read-only: employees whose approver is not the user of their manager of now"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from masterr_rows import *
M, U, T, X, P = '6b202bb2e65be97d24838e68', '6b202bb2e65be97d24838e75', '6b2032336833155b66a6470d', '6b20b4f5e65be97d2483ac76', '6b202ccce65be97d24838f11'; W = '6b202bb1a62994a5e39a4e6f'
def who(v):
    try: l = json.loads(v) if v else []
    except ValueError: l = []
    return [(a.get('accountId'), a.get('fullname')) for a in l if isinstance(a, dict)]
R = rows(W); by = {r['rowid']: r for r in R}; nm = {c['controlName']: c['controlId'] for c in Sheet('Employees').controls}; name = lambda r: r.get(nm.get('Employee Name') or nm.get('Name') or '') or ''
out = []
for r in R:
    m = rel(r.get(M)); mid = m[0][0] if m else ''; mu = who(by[mid].get(U)) if mid in by else []; mu0 = mu[0][0] if mu else ''
    t, x = who(r.get(T)), who(r.get(X)); a = [('time off', t), ('expense', x)]
    bad = [(k, v[0][1], v[0][0]) for k, v in a if v and v[0][0] != mu0]; miss = [k for k, v in a if not v and mu0]
    if bad or miss: out.append(dict(id=r['rowid'], name=name(r), manager=m[0][1] if m else '', manager_id=mid, mgr_user=mu[0][1] if mu else '', mgr_uid=mu0, bad=bad, empty=miss, prev=r.get(P), active=r.get(nm.get('Active') or ''), ctime=r.get('ctime')))
if __name__ == '__main__':
    print(len(R), 'employees;', len(out), 'with an approver who is not the user of the manager of now, or none')
    for o in out: print(o['id'][:8], o['name'][:44], '| manager', (o['manager'] or '-')[:34], '| his user', (o['mgr_user'] or '-')[:24], '|', [(k, n) for k, n, _ in o['bad']], 'empty', o['empty'], '| before:', str(o['prev'])[:8], '| act', o['active'], o['ctime'][:10])
