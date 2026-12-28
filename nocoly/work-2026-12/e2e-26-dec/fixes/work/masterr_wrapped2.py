"""read-only: the same damage in form rules, buttons, choice rules of fields and stored searches"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *; import glob, concurrent.futures as cf
BAD = re.compile(r'"id\\*":\s*\\*"\{')
def one(i):
    out = []; ok = 0
    for what, act, p in (('rule', 'GetControlRules', {'worksheetId': i, 'type': 1}), ('button', 'GetWorksheetBtns', {'worksheetId': i, 'appId': APP}), ('field', 'GetWorksheetControls', {'worksheetId': i, 'resultType': 3}), ('search', 'GetQueryBySheetId', {'worksheetId': i})):
        for k in range(3):
            try: r = s.api_call('Worksheet', act, p); break
            except Exception as e: r = None; time.sleep(1)
        if r is None: out.append((i, what, 'NOT READ')); continue
        ok += 1; r = r.get('data', r) if isinstance(r, dict) else r
        L = r if isinstance(r, list) else r.get('controls') or r.get('queries') or []
        for x in L:
            t = json.dumps({k: v for k, v in x.items() if k not in ('relationControls',)})
            if BAD.search(t): out.append((i, what, x.get('name') or x.get('controlName') or x.get('controlId') or x.get('ruleId')))
    return ok, out
ids = [f.split('/')[-1][:-5] for f in glob.glob('health/ws/*.json')]
with cf.ThreadPoolExecutor(8) as ex: R = list(ex.map(one, ids))
print(sum(a for a, _ in R), 'readings; wrapped twice:', [x for _, o in R for x in o][:20])
