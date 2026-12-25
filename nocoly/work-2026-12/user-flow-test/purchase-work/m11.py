from fixlib import *
from fixlib import _ws
w=Sheet('Invoices','PURCHASE-B10','purchase'); b=w.button('Add to Purchase Order'); w._backup('buttons',w.buttons())
d={k:v for k,v in b.items() if k not in('updateTime','updateAccountId','btnId')}
d['desc']='For what was billed but not ordered: the product lines of this bill that have no purchase order line become new lines of an order, and are matched with them. A bill with no product at all, such as a deposit, becomes a down payment on the order.'
_ws.save_button(s,w.id,d,btn_id=b['btnId'],app_id=APP); a=w.button('Add to Purchase Order')
print([k for k in set(a)|set(b) if a.get(k)!=b.get(k)],a['desc'][-90:])
change_log(kind='button',id=b['btnId'],name='Invoices: Add to Purchase Order',finding='PURCHASE-B10',lane='purchase',what='description names deposits',before=b['desc'])
