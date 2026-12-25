import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from wms3_idx import idx
pc=Sheet('Product Categories'); w=Sheet('Job Positions','HR-G1','hr')
H='Company name (Service)'
if not [c for c in w.controls if c['controlName']==H]:
    c=copy.deepcopy(pc.c('Path'))
    for x in('controlId','sourceControl','deleteTime','lastEditTime','sectionId'): c.pop(x,None)
    co=w.c('Company')['controlId']
    c.update(controlName=H,alias='x_hr__company_name',fieldPermission='011',row=17,col=0,size=6,desc='',hint='',dataSource=json.dumps({"type":"mdfunction","expression":f'CONCAT("",${co}$)',"status":1}))
    n=w.add([c],'helper: the name of the company as text, for the check on double jobs'); w.load()
    # one pinned save with a changed expression computes it on the old records
    w.change({H:{'dataSource':json.dumps({"type":"mdfunction","expression":f'CONCAT(${co}$,"")',"status":1})}},'same text, so the old records are worked out too')
h=w.c(H); print(h['controlId'],h['type'],h['fieldPermission'],h['row'],h['dataSource'])
time.sleep(8)
def rows():
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'appId':APP,'viewId':w.id,'pageIndex':1,'pageSize':500,'searchType':1,'status':1}); d=r.get('data',r); return d['data'] if isinstance(d,dict) else d
print([(x.get(w.c('Job Position')['controlId']),x.get(h['controlId'])) for x in rows()])
