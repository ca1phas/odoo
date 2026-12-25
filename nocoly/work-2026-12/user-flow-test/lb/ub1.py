from fixlib import *
L=('MRP-B19','mrp'); LOT=ws_id('Lots & Serial Numbers'); B=Sheet('Unbuild Orders',*L)
if not [c for c in B.controls if c['controlName']=='Lots Used']:
    mk=lambda n,a,d:{'controlName':n,'type':29,'enumDefault':2,'dataSource':LOT,'alias':a,'size':6,'desc':d,'fieldPermission':'101','strDefault':'000','showControls':['6ac327550e590eb436fe2f76'],'advancedSetting':{'showtype':'3','bidirectional':'0','allowlink':'1','allowcancel':'0','searchrange':'1'}}
    B.add([mk('Lots Used','x_lots_used','The lots and serial numbers that were taken apart.'),mk('Lots Made','x_lots_made','The lots and serial numbers of the parts that came back into stock.')],'which lots were taken apart and which came back')
if B.c('Lots Used')['row']==9999: B.change({'Lots Used':{'row':6,'col':0,'size':6},'Lots Made':{'row':6,'col':1,'size':6}},'below the two transfers')
U,K=B.c('Lots Used')['controlId'],B.c('Lots Made')['controlId']; print(U,K)
M=Sheet('Manufacturing Orders')
for n,i in (('Lots Used',U),('Lots Made',K)):
    if not [x for x in B.rules() if x['name']==n+' shown when there are some']:
        src=next(x for x in M.rules() if x['name']==n+' shown when there are some'); x=copy.deepcopy(src); x.pop('ruleId'); old=M.c(n)['controlId']; j=json.dumps(x).replace(old,i).replace(M.id,B.id); B.save_rule(json.loads(j),n+' shows only when filled')
Q=Sheet('Lots & Serial Numbers',*L); us=Q.c('Used In'); g=lambda n:B.c(n)['controlId']
if not [c for c in Q.controls if c['controlName']=='Unbuild Orders']:
    c={k:copy.deepcopy(v) for k,v in us.items() if k not in('controlId','sourceControl','relationControls','sourceControlId')}
    rf=json.loads(c['advancedSetting']['resultfilters']); a=rf[0]['groupFilters'][0]; e=copy.deepcopy(a); a['controlId']=U; e['controlId']=K; a['spliceType']=e['spliceType']=2; rf[0]['groupFilters']=[a,e]
    c['advancedSetting'].update(resultfilters=json.dumps(rf),sorts=json.dumps([{'controlId':'ctime','isAsc':False}]))
    c.update(controlName='Unbuild Orders',alias='x_unbuilt_in',dataSource=B.id,showControls=[g('Reference'),g('Product'),g('Quantity'),U,K],desc='The unbuild orders that took this lot apart, or that it came back from.',row=19,col=0,size=12)
    Q.add([c],'traceability through unbuild orders'); 
if Q.c('Unbuild Orders')['row']==9999: Q.change({'Unbuild Orders':{'row':19,'col':0,'size':12}},'below Used In')
c=Q.c('Unbuild Orders'); print(c['controlId'],c['row'],c['size'],c['fieldPermission'],c['showControls'],c['advancedSetting']['resultfilters'][:900])
print([(r['ruleId'],r['name']) for r in B.rules()])
json.dump(dict(U=U,K=K,L=c['controlId']),open('lb/ub.json','w'))
