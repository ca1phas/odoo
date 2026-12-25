from fixlib import *
P=Sheet('Purchase Orders','PURCHASE-B4','purchase'); L=Sheet('Purchase Order Lines','PURCHASE-B4','purchase')
j=lambda x:json.dumps(x,ensure_ascii=False)
nm={c['controlId']:c['controlName'] for c in L.controls}
for w,n in ((L,'The Same Product on Other Orders'),(P,'Products with a Purchase Warning')):
    c=w.c(n); print('##',n,j({k:v for k,v in c.items() if k in('hint','desc','advancedSetting','showControls','enumDefault','enumDefault2','sourceControlId','controlId','row','size','sectionId','viewId','dataSource')})[:2500])
    print([nm.get(i,i) for i in c.get('showControls') or []])
c=P.c('Order Lines'); print('## table',[(nm.get(i,i)) for i in c['showControls']], j(c['advancedSetting'])[:1500])
print('PTC',j(L.c('Price to Compare (MYR)').get('dataSource'))[:700])
v=L.view('Compare Prices'); print('VIEW',j({k:v.get(k) for k in('filters','sortCid','moreSort','showControls','displayControls','controls','fastFilters','advancedSetting')})[:2500])
print([nm.get(i,i) for i in (v.get('showControls') or [])])
