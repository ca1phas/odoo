from fixlib import *
L=('MRP-B19','wms'); M=Sheet('Manufacturing Orders',*L); U='6b2e2dc1bb0a1fd6d9c6e88e'; K='6b2e2dc1bb0a1fd6d9c6e890'
if M.c('Lots Used')['row']==9999: M.change({'Lots Used':{'row':9,'col':1,'size':4},'Lots Made':{'row':9,'col':2,'size':4}},'beside By-Products Transfer')
if not [x for x in M.rules() if x['name']=='Lots Used shown when there are some']:
    for n,i in(('Lots Used',U),('Lots Made',K)):
        src=next(x for x in M.rules() if x['name']=='Sub-Assemblies shown when there are some'); x=copy.deepcopy(src); old=M.c('Sub-Assemblies')['controlId']; x.pop('ruleId'); x['name']=n+' shown when there are some'
        j=json.dumps(x); assert old in j; M.save_rule(json.loads(j.replace(old,i)),n+' shows only when filled')
Q=Sheet('Lots & Serial Numbers',*L); tr=Q.c('Traceability'); lotrel='6ac327555e337edf2bf1bfaa'
g=lambda n:M.c(n)['controlId']
def q(name,alias,field,show,desc,row):
    c={k:copy.deepcopy(v) for k,v in tr.items() if k not in('controlId','sourceControl','relationControls','sourceControlId')}
    rf=json.loads(c['advancedSetting']['resultfilters']); rf[0]['groupFilters']=[x for x in rf[0]['groupFilters'] if x['controlId']==lotrel]; assert len(rf[0]['groupFilters'])==1; rf[0]['groupFilters'][0]['controlId']=field
    c['advancedSetting'].update(resultfilters=json.dumps(rf),sorts=json.dumps([{'controlId':g('End'),'isAsc':False}]))
    c.update(controlName=name,alias=alias,dataSource=M.id,showControls=show,desc=desc,row=row,col=0,size=12); return c
if not [c for c in Q.controls if c['controlName']=='Made In']:
    Q.add([q('Made In','x_made_in',K,[g('Reference'),g('Product'),g('Quantity To Produce'),U,g('End')],'The manufacturing orders this lot came out of, with the lots that went into them.',17),
           q('Used In','x_used_in',U,[g('Reference'),g('Product'),g('Quantity To Produce'),K,g('End')],'The manufacturing orders this lot went into, with the lots that came out of them.',18)],'traceability through manufacturing in both directions')
print([(c['controlName'],c['controlId'],c['type'],c['row'],c['size'],c['fieldPermission'],c['showControls']) for c in Q.controls if c['type']==51])
if any(c['row']==9999 for c in Q.controls if c['type']==51): Q.change({'Made In':{'row':17,'col':0,'size':12},'Used In':{'row':18,'col':0,'size':12}},'below Traceability')
print(Q.c('Made In')['advancedSetting'].get('resultfilters')[:500])
