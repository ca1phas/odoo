from fixlib import *
W=Sheet('Activities','CRM-B8','crm'); N='Reminder Time (Service)'; n0=len(W.controls)
MS=W.c('Meeting Start')['controlId']; DU=W.c('Due Date')['controlId']; RE=W.c('Reminder')['controlId']; TF=W.c('Type creates a calendar event')['controlId']
D=f'IF(ISBLANK(${DU}$),"",DATEADD(${DU}$,"-15m",2))'
M=f'DATEADD(${MS}$,CONCAT("-",IF(ISBLANK(${RE}$),0,${RE}$),"m"),2)'
ex=f'IF(ISBLANK(${MS}$),{D},IF(${TF}$==1,{M},{D}))'
W.change({N:{'dataSource':json.dumps({'type':'mdfunction','expression':ex,'status':1}),'row':21,'col':1,'size':6}},'meetings: the start less the minutes under Reminder; other activities: 15 minutes before the due date')
print(n0,len(W.controls))
