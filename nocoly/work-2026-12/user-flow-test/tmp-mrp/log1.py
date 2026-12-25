import sys; sys.path.insert(0,'.')
from fixlib import *
log_fix('mrp','MRP-B22','done','When an order is taken apart, parts with lots go back into stock in the lots the manufacturing order used. Without a manufacturing order, a bill whose parts have lots or serial numbers is now refused: nothing moves, the unbuild order stays a draft and a notice asks for the manufacturing order.','拆解后，有批次的零件会按原生产单用掉的批次退回库存。没有选生产单、而清单里有批次或序列号零件时，现在会被拒绝：库存不动，拆解单保持草稿，并提示要选生产单。',
 objects=['workflow Unbuild Orders: Unbuild 6b2a005de4b29d3f7d1f9b31','field BoM Lines: Component Tracking (Service) 6b2e23fbbb0a1fd6d9c6e11d','workflow Unbuild Orders Sub - A move of the order is turned around 6b2a0235ffa867db911675d4'],
 undo="the version before in fixes/changes.jsonl for 6b2a005de4b29d3f7d1f9b31; hide nothing else",
 test='Browser: unbuild of 1 Wall Paint by its bill without an order (UB/00041) and of 1 Coaster by its bill, no lots (UB/00040); look-up read on all 66 bill lines',
 seen='UB/00041 stays Draft, no transfers, notice: Please specify a manufacturing order. Components of this bill have lots or serial numbers. UB/00040 Done, both transfers Done. Runs without failure.',
 left='Three test transfers from before the repair are still Ready (WH/MFG/03730, 03735, 03890). By-products with lots were not tested.', records=['UB/00039','UB/00040','UB/00041'])
f=Flow('6b2b28c6ffa867db91e366e1','MRP-B14','mrp')
import json
a=f.d('A component for each line of the bill'); print(json.dumps({k:v for k,v in a.items() if k not in('flowNodeMap','controls','processList')},ensure_ascii=False)[:2500])
print(json.dumps(f.d('The lines of the bill'),ensure_ascii=False)[:1500])
print([ (k,a[k]) for k in a if 'ubProcess' in k or 'process' in k.lower()][:6])
