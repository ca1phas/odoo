from g7_lib import *
from fixlib import _fn,_wf
I={r['name']:r['id'] for r in rows(W)}; c=I['Which one stays']; g404=I['The ones that go']; CA=f'{W}_{c}'
if 'May they be merged?' not in I:
    if 'Merge opportunities' in I: _fn.delete_node(s,W,I['Merge opportunities'])
    b=add(W,c,1,'May they be merged?',extra={'gatewayType':2})
    print([(r['name'],r['id'],r['type'],r['parent'],r['depth']) for r in rows(W)])
else: print([(r['name'],r['id'],r['type'],r['depth']) for r in rows(W)])
