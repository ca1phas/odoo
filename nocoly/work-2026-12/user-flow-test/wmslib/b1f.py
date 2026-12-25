from fixlib import *
w=Sheet('Storage Capacity Lines','WMS-B1','wms3')
K='Category and Product or Package Type (Service)'
def ch(c):
    d=json.loads(c['dataSource']); assert d['expression'].startswith('CONCAT(')
    d['expression']='IF(ISBLANK($6ac3276c5e337edf2bf1c00a$),"",'+d['expression']+')'
    c['dataSource']=json.dumps(d,ensure_ascii=False)
w.change({K:ch},'The key of a capacity line stays empty while the line has no storage category')
print(w.c(K)['dataSource'])
