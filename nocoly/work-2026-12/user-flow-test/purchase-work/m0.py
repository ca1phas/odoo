from fixlib import *
w=Sheet('Invoices','PURCHASE-B9','purchase')
for n in ['Purchase Matching','Unmatch','Add to Purchase Order']:
    try:
        b=w.button(n); print(n, json.dumps({k:v for k,v in b.items() if v not in (None,'',[],{})},ensure_ascii=False)[:2200]); print()
    except Exception as e: print(n,e)
