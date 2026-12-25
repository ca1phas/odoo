import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from wms3_idx import idx
w=Sheet('Job Positions','HR-G1','hr')
old=[c for c in w.controls if c['controlName']=='Company name (Service)']
n,d,c=[w.c(x)['controlId'] for x in('Job Position','Department','Company')]
if old: w.change({old[0]['controlId']:{'controlName':'Name and company (Service)','alias':'x_hr__name_company','dataSource':json.dumps({"type":"mdfunction","expression":f'IF(ISBLANK(${d}$),"",CONCAT(${n}$,"|",${c}$))',"status":1})}},'the key for the check on doubles, empty without a department')
time.sleep(8); w.load(); h=w.c('Name and company (Service)')['controlId']
def rows(st):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'appId':APP,'viewId':w.id,'pageIndex':1,'pageSize':500,'searchType':1,'status':st}); d_=r.get('data',r); return d_['data'] if isinstance(d_,dict) else d_
for st in(1,9): print(st,[(x['rowid'][:4],x.get(n),repr(x.get(h))) for x in rows(st)][:16])
