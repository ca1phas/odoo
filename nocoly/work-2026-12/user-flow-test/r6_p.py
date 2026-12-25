from r5_new import search,cond,ref
import r5_new as N
from fixlib import *
N.LANE='finance'
P=Sheet('Payments'); J=[c for c in P.controls if c['controlName']=='Journal' and c['type']==29][0]['controlId']; print(J)
f=Flow('6ac47926a7d6780599905412','FIN-B5','finance'); st=f.id('When a payment is made or changed')
try:
  yes=[r['id'] for r in f.rows if r['name']=='Yes'][0]; assert yes=='6ac4792ec95312eaa154e31f'
  q=search(f,yes,"Its journal, for the series",ws_id('Journals'),[('rowid','Record ID',2,'9',[ref(st,0,J,'Journal')])])
  T='6aa9dabcbd43f55762c6f432'
  def ch(d):
    a='CONCAT("P", '; assert d['formulaValue'].startswith(a); d['formulaValue']=f'CONCAT(IF(${q}-{T}$ == 1, "P", ""), '+d['formulaValue'][len(a):]
  f.set("The number's prefix",ch); print(f.d("The number's prefix")['formulaValue']); print(json.dumps(f.d(q)['filters'])[:600])
  f.publish(["Its journal, for the series","The number's prefix"],'the number starts with P only when the journal has a series of its own for payments')
except Exception as e: print('ERR',str(e)[:500]); f.drop()
j=Sheet('Journals','FIN-B5','finance'); j.change({'6aa9dabcbd43f55762c6f432':{'advancedSetting':{'defsource':'[{"cid": "", "rcid": "", "staticValue": "1"}]'}}},'a new bank, cash or card journal starts with its own payment series')
