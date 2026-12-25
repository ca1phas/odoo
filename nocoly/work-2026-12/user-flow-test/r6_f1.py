from fixlib import *
w=Sheet('Invoices','FIN-B7','finance')
def like(src,**k):
  c={x:v for x,v in w.c(src).items() if x not in('controlId','relationControls','sourceControl','deleteTime','lastEditTime')}
  c=copy.deepcopy(c); adv=k.pop('adv',{}); c.update(k); c['advancedSetting']={**(c.get('advancedSetting') or {}),**adv}; return c
f=[like('6ad9e5518b55cec05722026c',controlName='Original Invoice Debited',alias='debit_origin_id',desc='The document this debit note was made from.',sourceControlId='',row=20,col=1,size=6),
 like('6ad9e5518b55cec05722026b',controlName='Debit Note Date',alias='x_debit__date',desc='The date of the debit note.'),
 like('6b2b99e2ee32e0febcf2b79f',controlName='Copy Lines',alias='x_debit__copy_lines',desc='The debit note starts with the lines of this document, for you to correct. Without it, the debit note starts empty. The lines of a credit note are never copied.')]
try: print(w.add(f,'fields of the debit note'))
except Stop as e: print('STOP',e)
w.load()
for c in w.controls:
  if c['controlName'] in('Original Invoice Debited','Child','Debit Note Date','Copy Lines','Debit Notes') or (c['type']==29 and c.get('dataSource')==w.id and c['row']>=9999): print(c['controlId'],c['controlName'],c['type'],c.get('alias'),c['row'],c['col'],c['size'],c.get('sourceControlId'),c['enumDefault'],c['fieldPermission'],c['advancedSetting'].get('bidirectional'))
