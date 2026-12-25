from fixlib import *
w=Sheet('Storage Capacity Lines','WMS-B1','wms3')
K='Category and Product or Package Type (Service)'
def ch(c):
    d=json.loads(c['dataSource']); assert '"",CONCAT(' in d['expression']
    d['expression']=d['expression'].replace('"",CONCAT(','CONCAT("No category ",$6ac32487896787ba36304a47$),CONCAT(',1)
    c['dataSource']=json.dumps(d,ensure_ascii=False)
w.change({K:ch},'A line without a category has a key of its own (its reference), so it blocks nobody')
print(w.c(K)['dataSource'])
