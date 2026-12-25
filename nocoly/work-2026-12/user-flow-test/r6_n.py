from fixlib import *
w=Sheet('Invoices','FIN-B7','finance'); F='6b2e29854c38d63d3e83f346'
M=[('6adac5b08b55cec0572218ac','Debited document number (Service)'),('6adac5cdfe0c0b51fb8e4f5b','Debited document MyInvois ID (Service)'),('6adac5cdfe0c0b51fb8e4f5c','Debited document MyInvois State (Service)'),('6adb2d4bcf181d9d8633cea0','Debited document MyInvois document name (Service)'),('6aed46b2186fe0df05a459e6','Debited document MyInvois document number (Service)')]
if not any(c['controlName']==M[0][1] for c in w.controls):
  fs=[]
  for i,n in M:
    c={k:copy.deepcopy(v) for k,v in w.c(i).items() if k not in('controlId','relationControls','sourceControl','deleteTime','lastEditTime')}; c.update(controlName=n,dataSource=f'${F}$',alias=''); fs.append(c)
  w.add(fs,'what the debit note reads from the document it debits, for its number and its e-invoice')
  w.change({'6b2abc3a60452c88e555b348':{'desc':"Why the new document is made. It is shown in the new document's reference."}},'the reason is also asked by Debit Note')
ids={n:w.c(n)['controlId'] for _,n in M}; json.dump(ids,open('r6_ids.json','w')); print(ids)
f=Flow('6aed2a4a25c83a31540eb6aa','FIN-B7','finance')
try:
  st='6aed2a4a25c83a31540eb6ac'; J='6aed2a5325c83a31540eba5d'; T='6aa9f847e54d2a34fa4dfeee'
  add=f'IF((${st}-{T}$ == "Customer Invoice" || ${st}-{T}$ == "Vendor Bill") && ${J}-6b2e29b960452c88e55a5471$ == 1 && CONCAT(${st}-{ids[M[0][1]]}$, "") != "", "D", ""), '
  def ch(d):
    a='"R", ""), '; assert d['formulaValue'].count(a)==1; d['formulaValue']=d['formulaValue'].replace(a,a+add)
  f.set("The number's prefix and year",ch); f.publish(["The number's prefix and year"],'a debit note of a journal with its own debit note series is numbered D…')
except Exception as e: print('ERR',e); f.drop()
