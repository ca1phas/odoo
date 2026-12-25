import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from crmnew import *
W=Sheet('Sales Teams','CRM-G2','crm'); M=W.c('Members')['controlId']; NM=W.c('Sales Team')['controlId']; EM=W.c('Email Alias')['controlId']; A=W.c('Active')['controlId']
f=newflow('ZZ TEST UAT CRM members trial','Trial of Lane A, 25 Dec 2026. Only teams called TEST UAT CRM. Can be deleted.','CRM-G2',dict(name='Trial start',appId=W.id,triggerId='4',assignFieldIds=[EM],operateCondition=[[cond('',0,NM,'Sales Team',2,'5',[{'value':'TEST UAT CRM'}])]]))
open('laneA/t1.id','w').write(f.wid)
try:
    n=f.add(f.st,SEARCH,'The other team',action='406',ws=W.id); t=(f.st,0)
    X=lambda ctrl,name,ty,cid,v=(),e=0: cond(n,7,ctrl,name,ty,cid,v,'406',e)
    f.set(n,{'appId':W.id,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[X('rowid','Record ID',2,'2',[ref(*t,'rowid','Record ID')])],[X(M,'Members',26,'3',[ref(*t,M,'Members')],1)],[X(NM,'Sales Team',2,'5',[{'value':'TEST UAT CRM'}])]]}]})
    u=f.add(n,ACTION,'Take them out',action='2',ws=W.id)
    f.set(u,{'appId':W.id,'appType':1,'actionId':'2','selectNodeId':n,'executeType':0,'fields':[{'fieldId':M,'type':26,'enumDefault':1,'addType':2,'nodeAppType':1,'nodeAppId':W.id,'nodeId':f.st,'sureNodeId':f.st,'nodeName':'Trial start','nodeTypeId':0,'fieldValueId':M,'fieldValueName':'Members','fieldValueType':'26','fieldValue':''}]})
    x=f.d(n); print(json.dumps([[(c['filedValue'],c['conditionId'],[v.get('controlName') or v.get('value') for v in c['conditionValues']]) for c in g] for q in x['filters'] for g in q['conditions']]))
    print(f.check())
except BaseException as e: print('ERR',repr(e),f.wid)
unlock(f.wid)
