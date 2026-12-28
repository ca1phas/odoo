"""E2E-WMS-B2: the stored search behind Repair Orders > Operation Type asks for the type of the transfer's warehouse; without a transfer the first one, as before"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
QID = '6b2bbb9e3c113f177061f252'; R2 = '6b2fdff34c38d63d3e847a35'
q = s.api_call('Worksheet', 'GetQuery', {'id': QID}); q = q.get('data', q); b = f'{FIX}/backup/query.{QID}.{now():%d%H%M%S}.json'; json.dump(q, open(b, 'w')); print('copy', b)
cond = {'controlId': '6ac327605e337edf2bf1bff2', 'dataType': 29, 'spliceType': 1, 'filterType': 24, 'dateRange': 0, 'dateRangeType': 0, 'value': '', 'values': [], 'minValue': '', 'maxValue': '', 'isAsc': False,
        'dynamicSource': [{'rcid': '', 'cid': R2, 'staticValue': '', 'isAsync': False, 'type': 0}], 'advancedSetting': {}, 'isGroup': False, 'groupFilters': [], 'emptyRule': 1}
if any(i['controlId'] == cond['controlId'] for i in q['items']): print('has it already')
elif '--go' in sys.argv:
    n = json.loads(json.dumps(q)); n['items'].append(cond); s.api_call('Worksheet', 'SaveQuery', n)
    g = s.api_call('Worksheet', 'GetQuery', {'id': QID}); g = g.get('data', g)
    print('differs:', {k: (q.get(k) if k != 'items' else len(q['items']), g.get(k) if k != 'items' else len(g['items'])) for k in set(q) | set(g) if q.get(k) != g.get(k)}); print(json.dumps([i for i in g['items'] if i['controlId'] == cond['controlId']]))
    change_log(kind='query', id=QID, name='Repair Orders > Operation Type', finding='E2E-WMS-B2', lane='masterr', what='the type of the warehouse of the transfer; without a transfer the first one', backup=os.path.basename(b))
