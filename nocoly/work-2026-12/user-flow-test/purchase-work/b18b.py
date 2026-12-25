from fixlib import *
j=lambda x:json.dumps(x,ensure_ascii=False)
P=Sheet('Purchase Orders'); C=Sheet('Contacts'); Pr=Sheet('Products')
print(j(P.c('Number of lines'))[:1500]); print(j(P.c('Untaxed Amount')['advancedSetting'])[:700])
t=P.c('Confirmation Date'); print(t['controlId'],t['type']); st=P.c('Status'); print([(o['key'],o['value']) for o in st['options']])
for c in Pr.controls:
    if c['controlName'] in('Product Type','Type'): print(c['controlName'],[(o['key'],o['value'],o.get('isDeleted')) for o in c['options']])
print(j([c for c in P.controls if c['controlName']=='Exchange rate missing'][0])[:900])
print(j(P.c("Vendor's Tax ID"))[:900])
