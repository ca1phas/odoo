from cj import *
f=Flow('6aab44254f2a99acac0f026f','FINB-B3','finance')
try:
  for n in ['6b1551d19f49f7a967adb0f5','6b1551d19f49f7a967adb0f6','6b1551d59f49f7a967adc03c','6b1551f4a7d279fdd1a370cb','6b1551f4a7d279fdd1a370cc','6b1551f79f49f7a967adf2cb','6aab44334f2a99acac0f049a','6ab351dce606b26d2608df75']:
    d=f.d(n); print(d.get('name'),'\n    ',cs(d.get('conditions') or d.get('operateCondition')))
  d=f.d('6b1551d29f49f7a967adb4ae'); print({k:v for k,v in d.items() if k in('fields','selectNodeId')} )
finally: f.drop()
