"""E2E-MASTER-B2: My Activities shows what is still to do: Status is Scheduled, the same condition as in Overdue, Today and Upcoming"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
w = Sheet('Activities', 'E2E-MASTER-B2', 'masterr'); ST = '6ab0cfb1e54d2a34fa4e8288'
v = w.view('My Activities'); f = [x for x in w.view('Today')['filters'] if x['controlId'] == ST]; assert len(f) == 1 and f[0]['values'] == ['e57ab284-3be1-44a3-b670-c07a92dabfb4']
if any(x['controlId'] == ST for x in v['filters']): print('done before')
else:
    v['filters'] = v['filters'] + [json.loads(json.dumps(f[0]))]; w.save_view(v, ['filters'], 'My Activities lists only what is still to do')
print([(w.c(x['controlId'])['controlName'], x['filterType'], str(x['values'])[:60]) for x in w.view('My Activities')['filters']])
