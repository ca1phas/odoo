import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow(sys.argv[1],'SALES-LOOK','sales'); f.show()
for a in sys.argv[2:]:
    d=f.d(a); print('##',d.get('name')); print(d.get('code') or json.dumps({k:v for k,v in d.items() if k in ('fields','conditions','operateCondition','filters','assignFieldIds','assignFieldNames','formulaValue','selectNodeName','inputDatas','triggerId','executeType')},ensure_ascii=False)[:1800])
f.drop()
