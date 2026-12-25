from fixlib import *
w=Sheet('Leads','CRM-G10','crm'); N='$'+w.c('Next Activity Deadline')['controlId']+'$'
if not [c for c in w.controls if c['controlName']=='Activity State Checked (Service)']:
    w.add([{'controlName':'Activity State Checked (Service)','type':15,'alias':'x_activity_state_checked','row':20,'col':2,'size':3,'fieldPermission':'011','desc':'','sectionId':'','advancedSetting':{'showtype':'3','showformat':'0','sorttype':'zh'}}],'the day the state was last worked out again')
T='$'+w.c('Activity State Checked (Service)')['controlId']+'$'
day=lambda x:f'(YEAR({x})*10000+MONTH({x})*100+DAY({x}))'
e=f'IF(CONCAT({N},"")=="","",IF({day(N)}<{day("DATENOW()")},"Overdue",IF({day(N)}=={day("DATENOW()")},"Today",IF(CONCAT({T},"")=="-","","Planned"))))'
w.add([{'controlName':'Activity State','type':53,'alias':'activity_state','row':11,'col':1,'size':3,'enumDefault2':2,'dataSource':json.dumps({'type':'mdfunction','expression':e,'status':1}),'desc':'Overdue, Today or Planned: how the earliest planned activity of this opportunity stands.','fieldPermission':'100','sectionId':'','advancedSetting':{'analysislink':'1','sorttype':'en'}}],'how the earliest planned activity stands')
