import sys; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from off import run
U='11111111-1111-1111-1111-111111111111'; V=U.replace('1','2'); A=U.replace('1','3')
base={'mode':'move','status':'Done','done':'["Done"]','keeps':1,'src':'Internal','dst':'Customer','valued':'["Internal","Transit"]','srcrel':U,'dstrel':V,'base':12,'lineq':12,'coacc':A}
r=run('6b17952e9f49f7a967027677','What it is worth',{**base,'cost':'17.73','olddiff':'-0.00272727','cur_kind':'out','cur_value':'-140','cur_cost':'11.67','cur_qty':'-12','cur_amount':'-140','cur_acc':A}); print('again',r.stdout,r.stderr[:300])
r=run('6b17952e9f49f7a967027677','What it is worth',{**base,'cost':'17.73','olddiff':'-0.00272727'}); print('first',r.stdout,r.stderr[:300])
r=run('6b17952e9f49f7a967027677','What it is worth',{**base,'cost':'5'}); print('standard',r.stdout,r.stderr[:300])
from fixlib import *
F='WMSD-B2'
w=Sheet('Stock',F,'mrp')
if 'Product Cost Rounding (Service)' not in [c['controlName'] for c in w.controls]:
    c=copy.deepcopy(w.c('Product Cost')); c.pop('controlId'); c.update(controlName='Product Cost Rounding (Service)',alias='x_product_cost_rounding',sourceControlId='6b2df52fee32e0febcf4f610',sourceControlType=6,dot=8)
    print(w.add([c],'hidden look-up: what rounding the product\'s cost left off'))
w=Sheet('Stock',F,'mrp'); L=w.c('Product Cost Rounding (Service)'); print(L['controlId'],L['dataSource'],L['sourceControlId'],L['fieldPermission'],L['dot'],w.c('Product Cost')['strDefault'])
def ch(c):
    d=json.loads(c['dataSource']); e=d['expression']; a='$6ac323b70e590eb436fe2e28$*$6b18e9be7b41a95eb7215805$'; assert e.count(a)==1
    d['expression']=e.replace(a,'$6ac323b70e590eb436fe2e28$*($6b18e9be7b41a95eb7215805$+IF(ISBLANK($'+L['controlId']+'$),0,$'+L['controlId']+'$))'); c['dataSource']=json.dumps(d)
w.change({'Value':ch},'Value uses the cost before rounding'); print(Sheet('Stock').c('Value')['dataSource'])
