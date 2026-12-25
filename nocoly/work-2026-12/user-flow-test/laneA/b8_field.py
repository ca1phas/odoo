from fixlib import *
import sys
W=Sheet('Activities','CRM-B8','crm'); N='Reminder Time (Service)'
MS=W.c('Meeting Start')['controlId']; DU=W.c('Due Date')['controlId']; RE=W.c('Reminder')['controlId']; TF=W.c('Type creates a calendar event')['controlId']
ex=f'IF(ISBLANK(${MS}$),"",DATEADD(${MS}$,CONCAT("-",IF(ISBLANK(${RE}$),0,${RE}$),"m"),2))'
ds=json.dumps({'type':'mdfunction','expression':ex,'status':1})
if not any(c['controlName']==N for c in W.controls):
    W.add([dict(controlName=N,type=53,enumDefault2=16,dataSource=ds,alias='x_reminder_time',fieldPermission='011',size=6,row=21,col=1,required=False,desc='',advancedSetting={'analysislink':'1','sorttype':'en','showformat':'DD/MM/YYYY#EN#','showtype':'6','hour12':'1'})],'when the reminder of a meeting is due: its start less the minutes under Reminder')
W.load(); c=W.c(N); print(json.dumps({k:v for k,v in c.items() if v not in (None,'',[],{},False,0)},ensure_ascii=False)[:900])
