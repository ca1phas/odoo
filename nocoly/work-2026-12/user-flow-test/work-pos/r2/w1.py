import sys; sys.path.insert(0,'.')
from fixlib import *
O='6ad9d695c097d7e1212f3feb'; RO='6ae993d1cf181d9d86356ac4'
f=Flow('6ad9d6891dea6a7784350a85','POS-B11','pos2')
try:
    ref=copy.deepcopy(f.d('Refund fully paid out')['conditions'][0])
    def relc(cid):
        return {"nodeId":O,"nodeName":"Get Parent POS Order","nodeType":7,"appType":1,"actionId":"406","filedId":RO,"filedValue":"Refund Of","sourceType":0,"advancedSetting":None,"filedTypeId":29,"enumDefault":1,"conditionId":cid,"value":None,"conditionValues":[],"ignoreEmpty":0,"ignoreValueEmpty":0,"ignoreCase":None,"fromValue":None,"toValue":None}
    def sale(d):
        g=copy.deepcopy(ref); g[1]['conditionId']='13'; g.append(relc('32'))   # total 0 or below, nothing left to pay out, no old sale
        d['operateCondition']=[d.pop('conditions')[0],g]
    def refund(d):
        g=d.pop('conditions')[0]; g.append(relc('31')); d['operateCondition']=[g]
    f.set('Sale fully paid',sale); f.set('Refund fully paid out',refund)
    def over(d):
        c=d['filters'][0]['conditions'][0]; n=copy.deepcopy(c[1]); n.update(filedId='6ad9d4bfcf181d9d8633a2ba',filedValue='Quantity',conditionId='12'); c.append(n)
    f.set('Find Over-refunded Sale Lines',over)
    for n in('Sale fully paid','Refund fully paid out'): print(n,[[ (c['filedValue'],c['filedTypeId'],c['conditionId']) for c in g] for g in f.d(n)['conditions']])
    f.diff()
    if '--pub' in sys.argv: f.publish(['Sale fully paid','Refund fully paid out','Find Over-refunded Sale Lines'],'an order that gives back goods without an old sale, or swaps them, is paid; goods taken back on an exchange are not read as refunded too often')
    else: f.drop()
except Exception as e: print('ERR',repr(e)[:900]); f.drop()
