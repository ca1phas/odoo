"""E2E-WMS-B2: Repair Orders gets two hidden relations (the operation type of the transfer, its warehouse), and the stored search behind Operation Type asks for the type of that warehouse"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
w = Sheet('Repair Orders', 'E2E-WMS-B2', 'masterr'); T = '6b2e2901ee32e0febcf52245'; OT = '6ac3228791143e1169ecc0aa'; WH = '6ac3227b896787ba363048f6'
N1, N2 = "Transfer's operation type (Service)", 'Warehouse of the transfer (Service)'
def d(r, c): return json.dumps([{'rcid': r, 'cid': c, 'staticValue': '', 'isAsync': False, 'type': 0}])
def make(name, src, entity, alias, r, c):
    b = w.c('Product Template'); n = {k: v for k, v in b.items() if k not in ('controlId', 'sourceControlId', 'relationControls', 'sourceControl', 'lastEditTime', 'deleteTime', 'sourceEntityName')}
    n.update(controlName=name, dataSource=src, sourceControlId='', sourceEntityName=entity, alias=alias, fieldPermission='011', required=False, desc='', hint=''); n['advancedSetting'] = {**b['advancedSetting'], 'defsource': d(r, c), 'bidirectional': '0'}; return n
have = {c['controlName']: c['controlId'] for c in w.controls}
if N1 not in have: w.add([make(N1, OT, 'Operation Types', 'x_transfer_type_id', T, '6ac3275b896787ba36304b44')], 'hidden: the operation type of the transfer a repair is made from'); w.load(); have = {c['controlName']: c['controlId'] for c in w.controls}
if N1 not in have: raise SystemExit('the first field is not to be read yet: look again after another small change, do not add it twice')
if N2 not in have: w.add([make(N2, WH, 'Warehouses', 'x_transfer_warehouse_id', have[N1], '6ac327605e337edf2bf1bff2')], 'hidden: the warehouse of that operation type'); w.load(); have = {c['controlName']: c['controlId'] for c in w.controls}
for n in (N1, N2):
    c = w.c(n); print(n, c['controlId'], c['type'], c['dataSource'], c.get('sourceControlId'), c['fieldPermission'], c['advancedSetting'].get('bidirectional'), c['advancedSetting'].get('defsource'))
