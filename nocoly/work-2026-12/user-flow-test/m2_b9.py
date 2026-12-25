from m2_g3a import *
L=('MRP-B9','mrp2'); m=Sheet('Manufacturing Orders',*L); h={c['controlName'] for c in m.controls}
u=ws_id('Unbuild Orders'); MO='6b29ff7460452c88e554e7fd'
if 'Unbuilds' not in h:
    c=copy.deepcopy(m.c('Sub-Assemblies'))
    for k in ('controlId','relationControls','sourceControl','sourceEntityName'): c.pop(k,None)
    flt=json.loads(c['advancedSetting']['resultfilters']); flt[0]['groupFilters'][0]['controlId']=MO
    c.update(controlName='Unbuilds',alias='unbuild_ids',dataSource=u,desc='The unbuild orders that took products of this order apart.',row=15,col=1,size=12,showControls=['6b29ff743c113f17705ed429','6b29ff743c113f17705ed42b','6b29ff7460452c88e554e803','6b2de9a24c38d63d3e83c091','6b29ff743c113f17705ed42a'])
    c['advancedSetting']['resultfilters']=json.dumps(flt)
    keep('U',m.add([c],'the unbuild orders of a manufacturing order')); m.load()
i=m.c('Unbuilds')['controlId']; m.change({'Unbuilds':{'row':15,'col':1,'size':12}},'place under Sub-Assemblies')
x=m.c('Unbuilds'); print({k:x.get(k) for k in('row','col','size','type','dataSource','showControls','fieldPermission')},x['advancedSetting'].get('resultfilters')[:420])
if not any(r['name']=='Unbuilds shown on a finished order' for r in m.rules()):
    r=copy.deepcopy(m.rule('Sub-Assemblies shown when there are some')); r.pop('ruleId'); r['name']='Unbuilds shown on a finished order'
    g=r['filters'][0]['groupFilters'][0]; g.update(controlId='6b200bba6833155b66a63a39',dataType=11,filterType=2,value='',values=['88d53add-4d58-458a-b11c-30c5a820eabe']); r['ruleItems'][0]['controls'][0]['controlId']=i; m.save_rule(r,'only a finished order can be taken apart')
