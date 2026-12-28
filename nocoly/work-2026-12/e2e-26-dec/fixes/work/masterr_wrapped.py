"""read-only: conditions on a person that a save wrapped twice (views, and the choice rules of fields), in all worksheets"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *; import glob, concurrent.futures as cf
def one(i):
    for k in range(3):
        try: d = Sheet(i).info(); d = d.get('data', d); break
        except Exception as e: d = {}; time.sleep(1)
    out = []
    for v in d.get('views') or []:
        t = json.dumps(v.get('filters') or []) + json.dumps(v.get('fastFilters') or []) + json.dumps((v.get('advancedSetting') or {}))
        if re.search(r'\\"id\\": ?\\"\{', t) or 'id\\\\\\":\\\\\\"{' in t or re.search(r'"id\\*":\s*\\*"\{', t): out.append((d.get('name'), v['name'], v['viewId']))
    return (1 if d.get('views') else 0), out
ids = [f.split('/')[-1][:-5] for f in glob.glob('health/ws/*.json')]
with cf.ThreadPoolExecutor(8) as ex: R = list(ex.map(one, ids))
print(sum(a for a, _ in R), 'of', len(ids), 'worksheets read; views with a person wrapped twice:', [x for _, o in R for x in o])
