from fixlib import *
w=Sheet('Storage Capacity Lines','WMS-B1','wms3')
ref=json.dumps
print(ref({k:v for k,v in Sheet('States','x','wms3').c('6b2cb26c3c113f177063a0f8').items() if v not in ('',[],None,False)},ensure_ascii=False))
print(ref({k:v for k,v in w.c('Product Key (Service)').items() if v not in ('',[],None,False)},ensure_ascii=False)[:900])
