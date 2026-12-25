import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
w=Sheet('Job Positions','HR-G1','hr'); K="Department's key (Service)"; k=w.c(K); print(k.get('strDefault'),k['dataSource'],k['sourceControlId'],k['fieldPermission'])
o=[x for x in w.controls if x.get('alias')=='x_hr__name_key'][0]['controlId']; s0=k.get('strDefault') or ''
w.change({K:{'strDefault':'10' if s0!='10' else '00'}},'fills the helper on the old records'); time.sleep(6)
w.load(); w.change({K:{'strDefault':s0 or '00'}},'and back'); time.sleep(8)
w.load(); e=json.loads(w.c(o)['dataSource']); e['expression']=e['expression'].replace('"",CONCAT','"" ,CONCAT') if '"",CONCAT' in e['expression'] else e['expression'].replace('"" ,CONCAT','"",CONCAT')
w.change({o:{'dataSource':json.dumps(e)}},'worked out again on the old records'); time.sleep(10)
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'appId':APP,'viewId':w.id,'pageIndex':1,'pageSize':500,'searchType':1,'status':1}); r=r.get('data',r); r=r['data'] if isinstance(r,dict) else r
print([(x['rowid'][:4],x.get(k['controlId']),x.get(o)) for x in r])
