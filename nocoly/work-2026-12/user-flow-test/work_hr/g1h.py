import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
w=Sheet('Job Positions','HR-G1','hr'); K="Department's key (Service)"; P=Sheet('Departments').c('Path (Service)')['controlId']
if w.c(K)['sourceControlId']!=P:
    w.change({K:{'sourceControlId':P,'sourceControlType':53,'strDefault':'10','row':17,'col':1}},'reads the path of the department, which ends in its own key'); time.sleep(5)
    w.load(); w.change({K:{'strDefault':'00'}},'fills it on the old records'); time.sleep(8); w.load()
o=[x for x in w.controls if x.get('alias')=='x_hr__name_key'][0]['controlId']
e=json.loads(w.c(o)['dataSource']); e['expression']=e['expression'].replace('"" ,CONCAT','"",CONCAT') if '"" ,CONCAT' in e['expression'] else e['expression'].replace('"",CONCAT','"" ,CONCAT')
w.change({o:{'dataSource':json.dumps(e)}},'worked out again on the old records'); time.sleep(10)
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'appId':APP,'viewId':w.id,'pageIndex':1,'pageSize':500,'searchType':1,'status':1}); r=r.get('data',r); r=r['data'] if isinstance(r,dict) else r
print(*[(x['rowid'][:4],(x.get(w.c(K)['controlId']) or '')[-45:],x.get(o)) for x in r],sep='\n')
