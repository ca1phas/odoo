from fixlib import *
sys.path.insert(0,'purchase-work'); from dup import rows
w=Sheet('Purchase Order Lines','PURCHASE-B3','purchase'); c=w.c('Printed label'); L=c['controlId']
D,K='6b1fa8ae6833155b66a62619','6b2a822e60452c88e555a70c'
before={r['rowid']:(r.get(L),r.get(D)) for r in rows(w.id)}; json.dump(before,open('purchase-work/b3before.json','w'),ensure_ascii=False)
d=json.loads(c['dataSource']); e=d['expression']; old=f'INCLUDE(CONCAT(${K}$,""),CONCAT(${D}$,""))'; assert e.count(old)==1
lab=f'FIND(CONCAT(${K}$,""),"\\"l\\":\\"","\\"")'
d['expression']=e.replace(old,old+f',AND(NOT({lab}==""),INCLUDE(CONCAT(${D}$,""),{lab}))')
print(d['expression'][300:900])
w.change({'Printed label':{'dataSource':json.dumps(d)}},"The vendor's own name with the purchase text below it counts as the whole label: our name is no longer put above it")
time.sleep(12); ch=0
for r in rows(w.id):
    b=before.get(r['rowid'])
    if b and b[0]!=r.get(L):
        ch+=1
        if ch<=3 or 'Ergo chair' not in str(b[0]): print(repr(b[0])[:140],'=>',repr(r.get(L))[:140])
print('changed',ch)
