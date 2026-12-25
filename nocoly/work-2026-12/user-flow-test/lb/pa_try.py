from lib import *
from lib import _wf,_fn
for w in ('6b200e7b7550ca82e61f3b4e','6b2939bee4b29d3f7dd88f2f','6b2a01e4becccd95cf15e1dd','6b2a022dffa867db9116646b','6b2e2e46e4b29d3f7dec72d3'): i=wf_info(w); print(w,i['name'],i['last'],i['by'],i['status'],i['version'])
f=Flow('6b200e7b7550ca82e61f3b4e','MRP-B19','mrp')
try:
    b=f.id('The order, while components are handed over')
    r=_fn.add_node(s,f.wid,1,b,name='Does stock still follow its components?',extra={'gatewayType':2}); f._read()
    for x in f.rows[:14]: print('  '*x['depth'],x['name'],x['type'],x['id'][-6:])
finally: f.drop()
