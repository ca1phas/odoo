import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6abd2862acc2cad9b0e71c1e','SALES-B2','sales')
d=f.d('When a line is added or its product, quantity or unit changes'); print(json.dumps({k:d.get(k) for k in ('assignFieldNames','assignFieldIds','triggerId','operateCondition')},ensure_ascii=False)[:1500])
d=f.d('Work out the price'); print([ (i.get('name'),i.get('value')) for i in d.get('inputDatas',[])])
for n in ('Nothing to price?','The discount','Price the line?','Write the price and discount'):
  try:
    d=f.d(n); print(n, json.dumps({k:v for k,v in d.items() if k in('formulaValue','fields','conditions','operateCondition','number','fieldValue')},ensure_ascii=False)[:1200])
  except Exception as e: print(n,e)
for k,v in f.det.items():
  if v.get('name')=='Yes': print(k, json.dumps(v.get('conditions') or v.get('operateCondition'),ensure_ascii=False)[:700])
f.drop()
