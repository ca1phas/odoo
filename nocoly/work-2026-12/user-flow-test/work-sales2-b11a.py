from fixlib import *
F='PRJ-B11'; L='sales2'
O=Sheet('Orders',F,L); Li=Sheet('Order Lines',F,L); I=Sheet('Invoices',F,L)
S='Timesheets Period: Start Date'; E_='Timesheets Period: End Date'
hint='Bills only the hours from this day on. Leave both dates empty to bill all hours not billed yet.'
def dt(n,a,desc): return {'controlName':n,'type':15,'alias':a,'desc':desc,'fieldPermission':'011','size':6,'row':9999,'col':0,'advancedSetting':{'showtype':'3','sorttype':'zh'}}
def has(w,n): return any(c['controlName']==n for c in w.controls)
if not has(O,S):
    ru=copy.deepcopy(O.c('Lines to invoice')); fl=json.loads(ru['advancedSetting']['filters'])
    def fi(cid,v): return {**copy.deepcopy(fl[0]),'controlId':cid,'values':[v]}
    fl+= [fi('6b2b29543c113f17705ff2d3','8bc89aea-e65e-5c71-8fc5-588e6795b0af'),fi('6b108a767b41a95eb71fd50a','fb61acf1-a534-448f-a443-c5470478de1a')]
    for k in ('controlId','sourceControl','relationControls'): ru.pop(k,None)
    ru.update(controlName='Lines with hours to invoice (Service)',alias='x_sales__lines_with_hours',row=9999,desc=''); ru['advancedSetting']=dict(ru['advancedSetting'],filters=json.dumps(fl))
    O.add([dt(S,'date_start_invoice_timesheet','The first day of the hours to bill. Leave both dates empty to bill all hours that are not on an invoice yet.'),
           dt(E_,'date_end_invoice_timesheet','The last day of the hours to bill. Leave both dates empty to bill all hours that are not on an invoice yet.'),ru],'the period of the hours to bill, asked by Create Invoice; and whether an order has such hours')
if not has(Li,'Quantity of the period (Service)'):
    Li.add([{'controlName':'Quantity of the period (Service)','type':6,'dot':2,'alias':'x_sales__period_quantity','desc':'','fieldPermission':'011','size':6,'row':9999,'col':0}],'what the hours of the chosen period make on this line, written before an invoice is made')
if not has(I,'Hours from (Service)'):
    I.add([dt('Hours from (Service)','x_sales__hours_from',''),dt('Hours to (Service)','x_sales__hours_to','')],'the period of the hours an invoice was made for')
for w in(O,Li,I):
    for c in w.controls:
        if c['controlName'] in (S,E_,'Lines with hours to invoice (Service)','Quantity of the period (Service)','Hours from (Service)','Hours to (Service)'): print(w.name,c['controlName'],c['controlId'],c['type'],c['fieldPermission'],c['alias'],c['row'],c.get('advancedSetting',{}).get('filters','')[-160:])
