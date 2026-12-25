from fixlib import *
from fixlib import _ws
import copy
w=Sheet('Activities','CRM-B9','crm'); lock(w.id,'CRM-B9','crm')
try:
    old=w.button('Reschedule'); allb={b['btnId']:b for b in w.buttons()}; bk=w._backup('button',old); new=copy.deepcopy(old)
    S,E_=w.c('Meeting Start')['controlId'],w.c('Meeting End')['controlId']
    new['writeControls']=old['writeControls']+[{'controlId':S,'type':3,'defsource':''},{'controlId':E_,'type':3,'defsource':''}]
    new['desc']='Change the due date of this activity, or the start and end of a meeting.'
    send={k:v for k,v in new.items() if k not in('updateTime','updateAccountId')}; send['appId']=APP
    r=_ws.save_button(s,w.id,send,btn_id=old['btnId'],app_id=APP); print(str(r)[:200])
    after={b['btnId']:b for b in w.buttons()}
    for i in allb:
        for k in allb[i]:
            if allb[i][k]!=after[i].get(k) and k!='updateTime': print('  ',allb[i]['name'],k,str(allb[i][k])[:150],'->',str(after[i].get(k))[:400])
    change_log(kind='button',id=old['btnId'],name='Activities: Reschedule',finding='CRM-B9',lane='crm',what='asks for start and end of a meeting',backup=bk)
finally: unlock(w.id)
t=Sheet('Activity Types','x','crm')
