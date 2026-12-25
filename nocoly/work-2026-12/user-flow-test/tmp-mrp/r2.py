import sys,json; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b2a005de4b29d3f7d1f9b31','MRP-B22','mrp')
print(f.code('Do its components have lots or serial numbers?'))
for n in ['The components of the bill','Is a manufacturing order needed?','Its components have lots or serial numbers']:
  print(n, json.dumps(f.d(n),ensure_ascii=False)[:1800])
unlock(f.id) if not callable(f.id) else unlock('6b2a005de4b29d3f7d1f9b31')
