"""read-only: how the approvers of these employees came about: the changes of Manager and of both approvers in the record's own log"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from masterr_appr import *; import concurrent.futures as cf, collections
F = {M: 'mgr', T: 'timeoff', X: 'expense'}
def short(v):
    try: l = json.loads(v) if isinstance(v, str) and v.startswith('[') else None
    except ValueError: l = None
    if l is not None: return '+'.join(str((a.get('fullname') or a.get('name') or '')[:14]) if isinstance(a, dict) else str(a)[:8] for a in l) or '-'
    return str(v or '-')[:14]
def logs(rid):
    L = []
    for p in range(1, 30):
        r = s.api_call('Worksheet', 'GetWorksheetOperationLogs', {'worksheetId': W, 'rowId': rid, 'pageIndex': p, 'pageSize': 50, 'objectType': 2}); d = r.get('data', r); l = d.get('logs') or []; L += l
        if len(l) < 50: break
    ev = []
    for l in L:
        for c in [l] + (l.get('child') or []):
            oc = c.get('operatContent') or {}; who_ = re.sub('<[^>]+>', '', str((c.get('opeartorInfo') or l.get('opeartorInfo') or {}).get('fullname')))
            ch = [f"{F[x['id']]} {short(x.get('oldValue'))}→{short(x.get('newValue'))}" for x in oc.get('logData') or [] if x['id'] in F and x.get('oldValue') != x.get('newValue')]
            if ch or oc.get('type') == 1: ev.append((oc.get('createTime'), who_[:46], '; '.join(ch) or 'made'))
    return sorted(set(ev))
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(6) as ex: E = dict(zip([o['id'] for o in out], ex.map(logs, [o['id'] for o in out])))
    json.dump(E, open('fixes/work/masterr_appr_log.json', 'w'), ensure_ascii=False, indent=0); g = collections.defaultdict(list)
    for o in out: g[' | '.join(f'{b}: {c}' for a, b, c in E[o['id']])].append(o['name'])
    for k, v in sorted(g.items(), key=lambda t: -len(t[1])): print(len(v), [x[:22] for x in v][:3], '\n     ', k[:520])
