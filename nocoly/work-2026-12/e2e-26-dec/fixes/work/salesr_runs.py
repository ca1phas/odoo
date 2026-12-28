"""read-only: runs of a workflow with their duration.   python3 fixes/work/salesr_runs.py <wid> 'since' [n of the slowest]    |   … --steps <run id>   the steps of one run with their times"""
import sys, json, datetime
sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s
from hap_cli.core.instance import _history_moment as moment
from hap_cli.core import instance as I
def runs(wid, since, pages=10):
    out = []
    for p in range(1, pages + 1):
        r = s.workflow_call('instance/getHistoryList', {'pageIndex': p, 'pageSize': 50, 'processId': wid, 'startDate': moment(since)}, method='GET'); r = r if isinstance(r, list) else (r.get('data') or r.get('list') or [])
        out += r
        if len(r) < 50: break
    return out
P = lambda x: datetime.datetime.strptime(str(x)[:19], '%Y-%m-%d %H:%M:%S')
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == '--steps':
        r = s.workflow_call('instance/getHistoryDetail', {'instanceId': a[1]}, method='GET'); r = r.get('data', r)
        for w in r.get('works') or []: print(str(w.get('startDate') or w.get('receiveDate') or w.get('createDate'))[:23], str(w.get('operationTime') or w.get('endDate') or w.get('completeDate'))[:23], (w.get('flowNode') or {}).get('name'), w.get('status'), str(w.get('cause') or '')[:80])
    else:
        R = runs(a[0], a[1]); d = sorted([((P(r['completeDate']) - P(r['createDate'])).total_seconds(), r['title'], r['createDate']) for r in R if r.get('completeDate')], reverse=True); n = int(a[2]) if len(a) > 2 else 15
        print(len(R), 'runs; slowest', [(int(x), t, c[5:16]) for x, t, c in d[:n]], 'median', d[len(d) // 2][0] if d else None, 'over 20 s:', sum(x[0] > 20 for x in d), 'over 60 s:', sum(x[0] > 60 for x in d))
