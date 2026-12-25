import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/laneA')
from lib import *
from hap_cli.core import workflow as _wf, flow_node as _fn
W=Sheet('Sales Teams','CRM-G2','crm'); M=W.c('Members')['controlId']; NM=W.c('Sales Team')['controlId']; EM=W.c('Email Alias')['controlId']
f=reopen(open('laneA/t1.id').read().strip()); t=(f.st,0)
try:
    n=f.add(f.st,MANY,'All the other teams',action='400',ws=W.id)
    X=lambda ctrl,name,ty,cid,v=(),e=0: cond(n,13,ctrl,name,ty,cid,v,'400',e)
    f.set(n,{'appId':W.id,'appType':1,'actionId':'400','executeType':2,'filters':[{'spliceType':1,'conditions':[[X('rowid','Record ID',2,'2',[ref(*t,'rowid','Record ID')]),X(M,'Members',26,'3',[ref(*t,M,'Members')],1),X(NM,'Sales Team',2,'5',[{'value':'TEST UAT CRM'}])]]}]})
    c=codestep(f,n,'What does it look like?',{'mine':f'${f.st}-{M}$','names':f'${n}-{NM}$','theirs':f'${n}-{M}$','ids':f'${n}-rowid$'},"output={t:JSON.stringify(input)};",{'mine':'a','names':'b','theirs':'c','ids':'d'})
    u=f.add('Take them out',ACTION,'Note it',action='2',ws=W.id)
    f.set(u,{'appId':W.id,'appType':1,'actionId':'2','selectNodeId':f.st,'executeType':0,'fields':[{'fieldId':EM,'type':5,'fieldValue':f'${c}-t$'}]})
    pub(f)
except BaseException as e: print('ERR',repr(e)); unlock(f.wid)
