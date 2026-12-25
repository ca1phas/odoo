from fixlib import *
F='SVC-G1'; L='sales2'; KEY='c84e0b17-6d25-5a9f-b3e8-51f7a02d9c46'
P=Sheet('Products',F,L); R=Sheet('Repair Orders',F,L)
if not any(o['key']==KEY for o in P.c('Create on Order')['options']):
    def ch(c):
        c['options'].append({'key':KEY,'value':'Repair Order','index':5,'isDeleted':False,'color':'','score':0.0,'hide':False})
        c['desc']='What a confirmed order makes for this service: a task in a project there is already, a project of its own, both, or a repair order.'
    P.change({'Create on Order':ch},'new choice Repair Order')
if not any(c['controlName'].startswith('Order line it was made for') for c in R.controls):
    R.add([{'controlName':'Order line it was made for (Service)','type':2,'enumDefault':2,'alias':'x_repair__order_line','size':6,'fieldPermission':'011','advancedSetting':{'sorttype':'en'}}],'the order line a repair was made for'); R.load()
print(R.c('Order line it was made for (Service)')['controlId'])
O=Sheet('Orders',F,L); w=O.c('Warehouse'); print(w['required'],w['advancedSetting'].get('defsource','')[:200])
b=json.load(open(sorted(__import__('glob').glob('fixes/backup/6b2b411df628c04aa336eb31.25*.json'))[-1])); print({k:v for k,v in b['details']['6b2b41b9f628c04aa3374bf7'].items() if v not in(None,'',[],{},False)})
for r in R.rules():
    if r['name'].startswith('Sales Order shown'): print(json.dumps(r['ruleItems'])[:300])
print([(c['controlId'],c['options']) for c in [R.c('Status')]][0][0],[(o['key'],o['value']) for o in R.c('Status')['options']],[(o['key'],o['value']) for o in R.c('Priority')['options']])
for b in R.buttons():
    if b['name'] in('Create Quotation','Create Invoice'): print(b['name'],json.dumps(b.get('filters'))[:700])
