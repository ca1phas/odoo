"""the member condition must be sent back as the plain id ('user-self'), or the server wraps it once more"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
w = Sheet('Activities', 'E2E-MASTER-B2', 'masterr'); v = w.view('My Activities')
for x in v['filters']:
    if x['filterType'] == 26 or x['dataType'] == 26:
        vals = []
        for a in x['values']:
            while isinstance(a, str) and a.startswith('{'): a = json.loads(a)['id']
            vals.append(a)
        x['values'] = vals; x['value'] = ''
print('sent:', [x['values'] for x in v['filters']]); w.save_view(v, ['filters'], 'My Activities lists only what is still to do (the member as a plain id)')
print('now:', json.dumps(w.view('My Activities')['filters'][0])[:700])
