from fixlib import *
L=('SVC-G2','wms'); TR='6b2e2901ee32e0febcf52245'; RV='6b2e2901ee32e0febcf52246'
SHOW=['6b20174da62994a5e39a448f','6b20174da62994a5e39a4493','6b20174da62994a5e39a4490','6b20174da62994a5e39a4499','6b20174da62994a5e39a449a']
t=Sheet('Transfer',*L); scr=t.c('Scraps')
if t.c(RV)['row']==9999:
    adv={k:v for k,v in scr['advancedSetting'].items() if k not in('bidirectional',)}
    t.change({RV:{'row':28,'col':0,'size':12,'sectionId':scr['sectionId'],'fieldPermission':'100','alias':'repair_ids','strDefault':'000','desc':'The repairs of goods that came in with this transfer.','showControls':SHOW,'advancedSetting':adv}},'Repairs placed on the tab Traceability, under Next Transfers')
c=t.c(RV); print({k:c[k] for k in('row','col','size','sectionId','fieldPermission','alias','showControls','advancedSetting')})
r=Sheet('Repair Orders',*L)
con=t.c('Contact')['controlId']
if not (r.c('Customer')['advancedSetting'].get('defsource')):
    r.change({'Customer':{'advancedSetting':{'defsource':json.dumps([{"rcid":TR,"cid":con,"staticValue":None,"isAsync":False,"type":0}])}}},'Customer comes from the transfer')
print(r.c('Customer')['advancedSetting'].get('defsource'))
if not [x for x in r.rules() if x['name']=='Transfer shown once there is one']:
    x=copy.deepcopy(r.rule('Sales Order shown once')); x.pop('ruleId'); x['name']='Transfer shown once there is one'
    r.save_rule(json.loads(json.dumps(x).replace('6b2aee1860452c88e555c09b',TR)),'Transfer shows on the repair only when there is one')
b=t.button('Allocation'); print(json.dumps(b['filters'])[:1800], b.get('btnId'))
