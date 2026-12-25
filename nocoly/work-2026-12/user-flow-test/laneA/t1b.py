import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from crmnew import *
W=Sheet('Sales Teams','CRM-G2','crm'); M=W.c('Members')['controlId']; NM=W.c('Sales Team')['controlId']
wid=open('laneA/t1.id').read().strip(); lock(wid,'CRM-G2','crm'); f=mk(wid,'CRM-G2'); st=next(i for i,x in f.nodes.items() if x['type']==START); n=f.id('The other team'); t=(st,0)
X=lambda ctrl,name,ty,cid,v=(),e=0: cond(n,7,ctrl,name,ty,cid,v,'406',e)
f.set(n,{'filters':[{'spliceType':1,'conditions':[[X('rowid','Record ID',2,'2',[ref(*t,'rowid','Record ID')]),X(M,'Members',26,'3',[ref(*t,M,'Members')],1),X(NM,'Sales Team',2,'5',[{'value':'TEST UAT CRM'}])]]}]})
x=f.d(n); print(json.dumps([[(c['filedValue'],c['conditionId'],[v.get('controlName') or v.get('value') for v in c['conditionValues']]) for c in g] for q in x['filters'] for g in q['conditions']]))
ok,t=f.check(); print(ok)
r=_wf.publish(s,wid,True); print((r or {}).get('isPublish')); unlock(wid)
