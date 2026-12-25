import sys; sys.path.insert(0,'.')
from fixlib import *
fx=lambda e: json.dumps({"type":"mdfunction","expression":e,"status":1})
T='6ab39292bd43f5576224145d'
o=Sheet('Orders','SALES-B4','sales'); num=o.c('Number')['controlId']; t=o.c('Online Signature text')
N='Order it was copied from (Service)'
if not any(c['controlName']==N for c in o.controls):
    f={k:copy.deepcopy(v) for k,v in t.items() if k in('type','enumDefault','enumDefault2','dot','unit','attribute','required','unique','advancedSetting')}
    f.update(controlName=N,alias='x_sales__copied_from',fieldPermission='011',controlPermissions='111',size=6,row=9999,col=0,desc='',hint='',dataSource=fx(f'CONCAT(${num}$," ")'))
    o.add([f],'hidden text: the number of the saved order; empty on a new form, still the old number on a form opened with Recreate')
o.change({N:{'dataSource':fx(f'CONCAT(${num}$,"")')}},'computes it on the orders that exist')
k=o.c(N)['controlId']
o.change({'Create from Template':{'advancedSetting':{'defaulttype':'','defaultfunc':'','defsource':'[{"cid": "", "rcid": "", "staticValue": "0"}]','dynamicsrc':''}},
 'Lines from the template (Service)':{'advancedSetting':{'defaultfunc':fx(f'IF(AND(${T}$==1,ISBLANK(${k}$)),-999999,"")')}}},'Create from Template back as it was; the template lines come only when the form is not a copy')
rows=[];i=1
while True:
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':o.id,'viewId':o.id,'appId':APP,'searchType':1,'status':1,'pageSize':500,'pageIndex':i,'keyWords':'','filterControls':[],'sortControls':[],'isGetWorksheet':False}); r=r.get('data',r); r=r.get('data',r) if isinstance(r,dict) else r
    rows+=r; i+=1
    if len(r)<500: break
print(len(rows),'filled',sum(1 for x in rows if x.get(k)), rows[3].get(k),rows[3].get(num),k)
