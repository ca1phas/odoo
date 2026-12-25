from cj import *
f=Flow('6aab44254f2a99acac0f026f','FINB-B3','finance')
try:
  T='6aad1419bd43f55762c758ab'
  src=f.d('6b1551d19f49f7a967adb0f6'); tmpl=[c for g in src['conditions'] for c in g if c['filedId']=='6aaa2b81e54d2a34fa4e022d'][0]
  tax=[c for c in Sheet('Invoice Lines','FINB-B3','finance').s['controls'] if c['controlId']==T][0] if hasattr(Sheet,'s') else None
  cond=copy.deepcopy(tmpl); cond.update(filedId=T,filedValue='Taxes',conditionId='8',conditionValues=[],enumDefault=2,sourceType=2,filedTypeId=29,advancedSetting={})
  names=[]
  def ch(d):
    for g in d['conditions']:
      if not any(c['filedId']==T for c in g): g.append(copy.deepcopy(cond))
  for n in ['6b1551d19f49f7a967adb0f5','6b1551d19f49f7a967adb0f6','6b1551f4a7d279fdd1a370cb','6b1551f4a7d279fdd1a370cc']:
    f.set(n,ch); d=f.d(n); names.append(d['name']); print(d['name'],'\n    ',cs(d['conditions'])[:1200])
  f.diff()
  f.publish(names,'A new line keeps the Taxes chosen by the clerk; the product\'s or account\'s taxes are written only while Taxes is empty')
except BaseException as e:
  print('ERR',repr(e)); f.drop()
