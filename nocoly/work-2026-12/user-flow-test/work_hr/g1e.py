import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from wms3_idx import idx
w=Sheet('Job Positions','HR-G1','hr'); D=Sheet('Departments'); T='One job position per department and company'
kd=D.c('Record key (Service)')['controlId']; q=D.c("Parent's path (Service)")
n,d,c=[w.c(x)['controlId'] for x in('Job Position','Department','Company')]
DK="Department's key (Service)"
if not [x for x in w.controls if x['controlName']==DK]:
    f=copy.deepcopy(q)
    for x in('controlId','sourceControl','deleteTime','lastEditTime','sectionId'): f.pop(x,None)
    f.update(controlName=DK,alias='x_hr__department_key',dataSource=f'${d}$',sourceControlId=kd,fieldPermission='011',row=17,col=1,size=6,desc='',hint='')
    w.add([f],'helper: the record id of the department'); w.load()
k=w.c(DK)['controlId']; o=[x for x in w.controls if x.get('alias')=='x_hr__name_company'][0]['controlId']
w.change({o:{'controlName':'Name, department and company (Service)','alias':'x_hr__name_key','dataSource':json.dumps({"type":"mdfunction","expression":f'IF(ISBLANK(${d}$),"",CONCAT(${n}$,"|",${k}$,"|",${c}$))',"status":1})}},'the key for the check on doubles, empty without a department')
time.sleep(10); w.load()
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'appId':APP,'viewId':w.id,'pageIndex':1,'pageSize':500,'searchType':1,'status':1}); r=r.get('data',r); r=r['data'] if isinstance(r,dict) else r
print([(x['rowid'][:4],x.get(o)) for x in r])
