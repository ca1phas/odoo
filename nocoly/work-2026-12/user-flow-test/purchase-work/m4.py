from fixlib import *
from fixlib import _ws
BILL,CN='85e5899a-cc81-4f02-a4d1-a77fbd62ce55','9811176a-1c10-40bd-99fa-adcf3e9245bf'; DR,PO_='0979d4bb-c722-4fa4-9591-1bfb0fb04d05','4524c691-8ce2-46bf-8a27-c2a857379a81'
TYPE,ST='6aa9f847e54d2a34fa4dfeee','6aa9f847e54d2a34fa4dfeef'
w=Sheet('Invoices','PURCHASE-B9','purchase')
w._backup('buttons',w.buttons())
def norm(b): return {k:v for k,v in b.items() if k not in('updateTime','updateAccountId')}
for n in ['Purchase Matching','Unmatch','Add to Purchase Order']:
    b=w.button(n); d=copy.deepcopy({k:v for k,v in b.items() if k not in('updateTime','updateAccountId')})
    for x in d['filters']:
        if x['controlId']==ST: x['values']=[DR,PO_]; x['value']=''
        if x['controlId']==TYPE and n!='Add to Purchase Order': x['values']=[BILL,CN]; x['value']=''
    _ws.save_button(s,w.id,{k:v for k,v in d.items() if k!='btnId'},btn_id=b['btnId'],app_id=APP)
    a=w.button(n)
    print(n,{k:(b.get(k),a.get(k)) if k!='filters' else [(x['controlId'][-4:],x['filterType'],x['values']) for x in a['filters']] for k in set(a)|set(b) if norm(a).get(k)!=norm(b).get(k)})
    change_log(kind='button',id=b['btnId'],name='Invoices: '+n,finding='PURCHASE-B9' if n!='Unmatch' else 'PURCHASE-B12',lane='purchase',what='offered on posted documents too; Purchase Matching and Unmatch also on vendor credit notes',before='draft vendor bills only')
l=Sheet('Invoice Lines','PURCHASE-B12','purchase')
v=[x for x in l.views() if x['viewId']=='6b2a053e4c38d63d3e7e7eee'][0]
v=copy.deepcopy(v)
for x in v['filters']:
    if x['controlId']=='6ab2cb9ae54d2a34faaa9b98': x['values']=[BILL,CN]; x['value']=''
l.save_view(v,['filters'],'Not matched also lists the lines of vendor credit notes')
