from fixlib import *
from fixlib import _ws
w=Sheet('Invoices','FIN-B7','finance'); K={o['value']:o['key'] for o in w.c('6aa9f847e54d2a34fa4dfeee')['options'] if not o.get('isDeleted')}; print(K)
if not any(b['name']=='Debit Note' for b in w.buttons()):
  old=w.buttons(); bk=w._backup('buttons',old); c=w.button('Credit Note')
  f=copy.deepcopy(c['filters']); f[1]['values']=[K['Customer Invoice'],K['Customer Credit Note'],K['Vendor Bill'],K['Vendor Credit Note']]
  e=copy.deepcopy(f[0]); e.update(controlId='6b2e29854c38d63d3e83f346',dataType=29,filterType=7,value='',values=[]); f.append(e)
  d={k:v for k,v in c.items() if k not in('btnId','updateTime','updateAccountId')}
  today=next(x['defsource'] for x in c['writeControls'] if x['type']==3)
  d.update(name='Debit Note',workflowType=1,workflowId='',filters=f,desc="Makes a draft debit note linked to this document, to charge more than it did. It takes the reason and date you give and, when ticked, this document's lines.",
   writeControls=[{'controlId':'6b2abc3a60452c88e555b348','type':2,'defsource':''},{'controlId':'6b2e29854c38d63d3e83f348','type':3,'defsource':today},{'controlId':'6b2e29854c38d63d3e83f349','type':2,'defsource':''}])
  r=_ws.save_button(s,w.id,d,app_id=APP); print(json.dumps(r)[:300])
  new=w.button('Debit Note'); change_log(kind='button',id=new['btnId'],name='Invoices: Debit Note',finding='FIN-B7',lane='finance',what='new button',before='',backup=bk)
  o={b['btnId']:b for b in old}; print('others changed:',[b['name'] for b in w.buttons() if b['btnId'] in o and o[b['btnId']]!=b])
b=w.button('Debit Note'); print(json.dumps(b,ensure_ascii=False)[:2600])
