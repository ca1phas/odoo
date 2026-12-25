from fixlib import *
import hap_cli.core.app_creator.fields as F
w=Sheet('Leads','CRM-G10','crm'); a=Sheet('Activities','CRM-G10','crm')
print('sum of orders size',w.c('Sum of Orders')['size'], json.dumps(json.loads(w.c('Quotations')['advancedSetting']['filters']))[:500])
acts=[c for c in w.controls if c['controlId'].endswith('9d11')][0]['controlId']; due=a.c('Due Date')['controlId']; st=a.c('Status')['controlId']; act=[c for c in a.controls if c['controlName']=='Active'][0]['controlId']
f=copy.deepcopy(w.c('Quotations'))
flt=[{"controlId":st,"dataType":11,"spliceType":1,"filterType":51,"dateRange":0,"dateRangeType":0,"value":"","values":["e57ab284-3be1-44a3-b670-c07a92dabfb4"],"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}]
new={'controlName':'Next Activity Deadline','type':37,'alias':'activity_date_deadline','row':11,'col':2,'size':3,'enumDefault':3,'enumDefault2':16,'dataSource':f'${acts}$','sourceControlId':due,'desc':'When the earliest planned activity of this opportunity is due.','fieldPermission':'100','sectionId':'','advancedSetting':{'sorttype':'zh','showtype':'4' if 0 else '1','showformat':'0','filters':json.dumps(flt)}}
v=json.load(open('snap/ws/'+ws_id('Leads')+'.json')); 
print(json.dumps({k:x for k,x in a.c('Due Date').items() if x not in (None,'',[],{},False,0)})[:600])
if 'go' in sys.argv: print(w.add([new],'When the earliest planned activity is due'))
