from fixlib import *
import copy
w=Sheet('Activities','CRM-B6','crm'); t=Sheet('Activity Types','CRM-B6','crm')
base=w.c('Type creates a calendar event'); R=w.c('Activity Types')['controlId']; sec=w.c('Due Date').get('sectionId') or ''
def look(name,src,alias,row):
    x=t.c(src); c=copy.deepcopy(base); 
    for k in('sourceControl','controlId'): c.pop(k,None)
    c.update(controlName=name,sourceControlId=x['controlId'],sourceControlType=x['type'],enumDefault=1,strDefault='00',alias=alias,row=row,col=0,size=6,sectionId=sec,desc='',advancedSetting={'sorttype':'en'})
    return c
if not [c for c in w.controls if c['controlName']=='Type Schedule (Service)']:
    w.add([look('Type Schedule (Service)','Schedule','x_type_delay_count',28),look('Type Delay Unit (Service)','Delay Unit','x_type_delay_unit',29)],'the days and the unit of the chosen type, read by the default of Due Date')
S,U=w.c('Type Schedule (Service)'),w.c('Type Delay Unit (Service)')
for c in(S,U): print(c['controlId'],c['type'],c['dataSource'],c['sourceControlId'],c['sourceControlType'],c['fieldPermission'],c['row'],c['enumDefault'])
s_,u_=S['controlId'],U['controlId']
expr=f"DATEADD(DATENOW(),CONCAT('+',IF(${u_}$=='Weeks',7,1)*${s_}$,IF(${u_}$=='Months','M','d')),2)"
fn=json.dumps({'type':'mdfunction','expression':expr,'status':1})
def dyn(src): return json.dumps([{'rcid':R,'cid':t.c(src)['controlId'],'staticValue':''}])
w.change({'Summary':{'row':1,'advancedSetting':{'defsource':dyn('Default Summary')}},
          'Activity Types':{'row':0},'About':{'row':0},
          'Notes':{'advancedSetting':{'defsource':dyn('Default Note')}},
          'Due Date':{'advancedSetting':{'defsource':'','defaulttype':'1','defaultfunc':fn}}},'choosing the type fills in summary, due date and note; the type is asked first')
