from fixlib import *
P=Sheet('Repair Parts','SVC-G11','service'); n0=len(P.controls)
SM=P.c('Stock Move')['controlId']; RO=P.c('Repair Order')['controlId']; TY=P.c('Type')['controlId']; MST='6ac322a60e590eb436fe2d95'; RST='6b20174da62994a5e39a4490'
A='Move Status Kept (Service)'; B='Repair Status Kept (Service)'
have={c['controlName'] for c in P.controls}
if A not in have:
    lk=lambda n,al,ds,src:dict(controlName=n,type=30,enumDefault=1,dataSource=f'${ds}$',sourceControlId=src,sourceControlType=11,strDefault='00',alias=al,fieldPermission='011',size=6,row=9999,col=0,required=False,desc='',advancedSetting={'sorttype':'en'})
    P.add([lk(A,'x_move_state_kept',SM,MST),lk(B,'x_repair_state_kept',RO,RST)],'the status of the stock move and of the repair, kept on the part, for its availability')
P.load(); ms=P.c(A)['controlId']; rs=P.c(B)['controlId']; print({k:v for k,v in P.c(A).items() if k in('strDefault','dataSource','sourceControlId','sourceControlType','fieldPermission')})
words=f"IF($${''}{{}}$$".replace('{}','')  # (unused)
fx=lambda e:json.dumps({'type':'mdfunction','expression':e,'status':1})
live=f'OR(${rs}$=="Confirmed",${rs}$=="Under Repair")'
word=f'IF({live},IF(${TY}$=="Add",IF(OR(${ms}$=="Ready",${ms}$=="Done"),"Available",IF(${ms}$=="Partially Available","Partly available",IF(${ms}$=="Waiting Another Operation","Waiting for another transfer",IF(${ms}$=="Waiting","Not available","")))),""),"")'
miss=f'IF({live},IF(${TY}$=="Add",IF(OR(${ms}$=="Partially Available",${ms}$=="Waiting Another Operation",${ms}$=="Waiting"),1,0),0),0)'
if 'Availability' not in have:
    P.add([dict(controlName='Availability',type=53,enumDefault2=2,dataSource=fx(word),alias='x_availability',fieldPermission='100',size=6,row=3,col=1,required=False,desc='Whether this part is reserved for the repair. Shown while the repair is confirmed or under repair.',advancedSetting={'sorttype':'en','analysislink':'1'}),
           dict(controlName='Not Available (Service)',type=53,enumDefault2=6,dot=0,dataSource=fx(miss),alias='x_not_available',fieldPermission='011',size=6,row=9999,col=0,required=False,desc='',advancedSetting={'sorttype':'en'})],'says for each part whether it is there')
P.load(); print(n0,len(P.controls)); print(P.c('Availability')['controlId'],P.c('Not Available (Service)')['controlId'])
