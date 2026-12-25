from fixlib import *
P=Sheet('Repair Parts','SVC-G11','service'); R=Sheet('Repair Orders','SVC-G11','service'); p0,r0=len(P.controls),len(R.controls)
fx=lambda e:json.dumps({'type':'mdfunction','expression':e,'status':1})
ms=P.c('Move Status Kept (Service)')['controlId']; rs=P.c('Repair Status Kept (Service)')['controlId']; TY=P.c('Type')['controlId']; DM=P.c('Demand')['controlId']; SM=P.c('Stock Move')['controlId']
Q='Reserved Kept (Service)'
if not any(c['controlName']==Q for c in P.controls):
    P.add([dict(controlName=Q,type=30,enumDefault=1,dataSource=f'${SM}$',sourceControlId='6ac322a60e590eb436fe2d93',sourceControlType=37,strDefault='00',alias='x_reserved_kept',fieldPermission='011',size=6,row=9999,col=0,required=False,desc='',advancedSetting={'sorttype':'zh'})],'how much of the part is reserved, kept on the part')
P.load(); q=P.c(Q)['controlId']
live=f'OR(${rs}$=="Confirmed",${rs}$=="Under Repair")'
word=f'IF({live},IF(${TY}$=="Add",IF(OR(${ms}$=="Ready",${ms}$=="Done"),"Available",IF(${ms}$=="Partially Available",CONCAT("Only ",ROUND(IF(CONCAT(${q}$,"")=="",0,${q}$),2)," of ",ROUND(${DM}$,2)," available"),IF(${ms}$=="Waiting Another Operation","Waiting for another transfer",IF(${ms}$=="Waiting","Not available","")))),""),"")'
lvl=f'IF({live},IF(${TY}$=="Add",IF(OR(${ms}$=="Ready",${ms}$=="Done"),1,IF(OR(${ms}$=="Partially Available",${ms}$=="Waiting Another Operation",${ms}$=="Waiting"),2,0)),0),0)'
n=[c for c in P.controls if c['controlName'] in ('Not Available (Service)','Availability Level (Service)')][0]['controlId']
P.change({'Availability':{'dataSource':fx(word)},n:{'controlName':'Availability Level (Service)','alias':'x_availability_level','dataSource':fx(lvl)}},'words with the number that is there; level 1 there, 2 missing')
have={c['controlName'] for c in R.controls}
if 'Parts Level (Service)' not in have:
    R.add([dict(controlName='Parts Level (Service)',type=37,enumDefault=2,enumDefault2=6,dot=0,dataSource=f"${R.c('Parts')['controlId']}$",sourceControlId=n,alias='x_parts_level',fieldPermission='011',size=6,row=9999,col=0,required=False,desc='',advancedSetting={'sorttype':'zh','filters':'[]','roundtype':'2'})],'the worst availability of the parts: 1 all there, 2 one is missing')
R.load(); L=R.c('Parts Level (Service)')['controlId']; ST=R.c('Status')['controlId']
if 'Parts Availability' not in have:
    e=f'IF(OR(${ST}$=="Confirmed",${ST}$=="Under Repair"),IF(CONCAT(${L}$,"")=="","",IF(${L}$==2,"Not available",IF(${L}$==1,"Available",""))),"")'
    R.add([dict(controlName='Parts Availability',type=53,enumDefault2=2,dataSource=fx(e),alias='parts_availability',fieldPermission='100',size=6,row=8,col=1,required=False,desc='Whether all parts to add are reserved for this repair. The column Availability of the parts says which one is missing.',advancedSetting={'sorttype':'en','analysislink':'1'})],'says whether the parts are there')
P.load(); R.load(); print(p0,len(P.controls),r0,len(R.controls)); print(L,R.c('Parts Availability')['controlId'],q,n)
