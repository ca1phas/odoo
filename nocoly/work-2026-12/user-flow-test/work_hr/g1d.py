import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from wms3_idx import idx
w=Sheet('Job Positions','HR-G1','hr'); T='One job position per department and company'
lock(w.id,'HR-G1','hr')
try:
    for x in idx(w.id):
        if x['customeIndexName']==T and x['indexStateId']==-1 and x['createTime']>'2026-12-25 15:':
            print(json.dumps(s.api_call('Worksheet','RemoveRowIndex',{'appId':APP,'worksheetId':w.id,'indexConfigId':x['indexConfigId']}))[:200]); change_log(kind='unique index',id=w.id,name='Job Positions',finding='HR-G1',lane='hr',what='removed my index that was not built '+x['indexConfigId'],before='made 15:19 today by this repair'); time.sleep(2)
    r=s.api_call('Worksheet','AddRowIndex',{'appId':APP,'worksheetId':w.id,'customeIndexName':T,'indexFields':[{'fieldId':w.c(f)['controlId'],'indexType':'1','isSystem':False} for f in ('Name, department and company (Service)',)],'uniqueIndex':True,'wildcardIndex':False,'sparseIndex':True,'backgroundIndex':True}); print(json.dumps(r)[:300])
    change_log(kind='unique index',id=w.id,name='Job Positions',finding='HR-G1',lane='hr',what=T+': Name, department and company (Service), sparse',before='no index')
finally: unlock(w.id)
for k in range(12):
    i=[x for x in idx(w.id) if x['customeIndexName']==T]; print(k,[(x['indexConfigId'],x['indexStateId']) for x in i],flush=True)
    if i and all(x['indexStateId']!=0 for x in i): break
    time.sleep(8)
