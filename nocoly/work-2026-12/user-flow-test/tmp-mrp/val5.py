import sys; sys.path.insert(0,'.')
from fixlib import *
F='WMSB-B6, WMSD-B1, WMSD-B2'
w=Sheet('Product Variants',F,'mrp')
num=copy.deepcopy(w.c('Logged Cost')); fun=copy.deepcopy(w.c('Replenish: Proposed Quantity (Service)'))
OH='6b10cb0be65be97d24808ef4'; COST='6aa90c69f363582dd37a6229'
def mk(base,**k):
    c=copy.deepcopy(base); c.pop('controlId'); c.update(k); return c
if 'Exact Cost (Service)' not in [c['controlName'] for c in w.controls]:
    new=w.add([mk(num,controlName='Exact Cost (Service)',alias='x_valuation__exact_cost',dot=8),
               mk(num,controlName='Valued Quantity (Service)',alias='x_valuation__valued_quantity',dot=4)],'hidden figures behind Total Value: the cost before rounding, and the quantity that is the company\'s own (internal and in transit)')
    print(new)
w=Sheet('Product Variants',F,'mrp'); EX=w.c('Exact Cost (Service)')['controlId']; VQ=w.c('Valued Quantity (Service)')['controlId']
def ex(e): return json.dumps({'type':'mdfunction','expression':e,'status':1})
if 'Unit Value (Service)' not in [c['controlName'] for c in w.controls]:
    print(w.add([mk(fun,controlName='Unit Value (Service)',alias='x_valuation__unit_value',dot=8,dataSource=ex(f'IF(ISBLANK(${COST}$),0,IF(ISBLANK(${EX}$),${COST}$,IF(ABS(${EX}$-${COST}$)<0.00501,${EX}$,${COST}$)))')),
           mk(fun,controlName='Quantity to Value (Service)',alias='x_valuation__quantity',dot=4,dataSource=ex(f'IF(ISBLANK(${VQ}$),${OH}$,${VQ}$)'))],'hidden formulas behind Total Value'))
w=Sheet('Product Variants',F,'mrp')
for n in ('Exact Cost (Service)','Valued Quantity (Service)','Unit Value (Service)','Quantity to Value (Service)'):
    c=w.c(n); print(n,c['controlId'],c['type'],c['dot'],c['fieldPermission'],c['alias'],c['enumDefault2'],c['dataSource'][:220],c['advancedSetting'])
