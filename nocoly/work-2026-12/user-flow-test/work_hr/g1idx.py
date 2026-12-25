import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from wms3_idx import idx
w=Sheet('Job Positions','HR-G1','hr'); w.change({'Company name (Service)':{'row':17,'col':0,'size':6}},'its place')
T='One job position per department and company'
if not [i for i in idx(w.id) if i['customeIndexName']==T]:
    lock(w.id,'HR-G1','hr')
    try:
        r=s.api_call('Worksheet','AddRowIndex',{'appId':APP,'worksheetId':w.id,'customeIndexName':T,'indexFields':[{'fieldId':w.c(f)['controlId'],'indexType':'1','isSystem':False} for f in ('Job Position','Department','Company name (Service)')],'uniqueIndex':True,'wildcardIndex':False,'sparseIndex':False,'backgroundIndex':True}); print(json.dumps(r,ensure_ascii=False)[:300])
        change_log(kind='unique index',id=w.id,name='Job Positions',finding='HR-G1',lane='hr',what=T+': Job Position + Department + Company name (Service)',before='no index')
    finally: unlock(w.id)
for k in range(12):
    i=[x for x in idx(w.id) if x['customeIndexName']==T]; print(k,[(x['indexConfigId'],x['indexStateId']) for x in i],flush=True)
    if i and i[0]['indexStateId']!=0: break
    time.sleep(8)
