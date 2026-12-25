import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/laneA')
from lib import *
from hap_cli.core import workflow as _wf, flow_node as _fn
import r5_new as N
W=Sheet('Sales Teams','CRM-G2','crm'); M=W.c('Members')['controlId']; NM=W.c('Sales Team')['controlId']; A=W.c('Active')['controlId']; T=W.id
f=Flow('6b2e1bc8fde3866cd8cb4ae4','CRM-G2','crm'); f.used={i for i,r in f.nodes.items() if r['type']==PATH}
SUBN='CRM Sub - Who is in a saved sales team leaves another team'
try:
    st=next(i for i,r in f.nodes.items() if r['type']==START); over=f.id('The warning is over')
    f.set(st,lambda d:d.update(name='A sales team is made, its members change, or it is taken out of the archive',assignFieldIds=[M,A]))
    q=N.search(f,over,'The team as it is now',T,[('rowid','Record ID',2,'1',[ref(st,0,'rowid','Record ID')])])
    b=N.branch(f,q,'Is it in use, with members?','Yes',[[cond(q,7,A,'Active',36,'29',action='406'),cond(q,7,M,'Members',26,'7',action='406',enum=1)]],'No')
    m=f.add(b[0],MANY,'The other teams they are in',action='400',ws=T)
    X=lambda ctrl,name,ty,cid,v=(),e=0: cond(m,13,ctrl,name,ty,cid,v,'400',e)
    f.set(m,{'appId':T,'appType':1,'actionId':'400','executeType':2,'numberFieldValue':{'fieldValue':'100'},'sorts':[{'controlId':NM,'controlType':2,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[X('rowid','Record ID',2,'2',[ref(st,0,'rowid','Record ID')]),X(A,'Active',36,'29'),X(M,'Members',26,'3',[ref(q,7,M,'Members','406')],1)]]}]})
    c=codestep(f,m,'Who is taken out of which team?',{'team':f'${q}-{NM}$','mine':f'${q}-{M}$','names':f'${m}-{NM}$','theirs':f'${m}-{M}$'},open('laneA/g2.js').read(),{'team':'Team A','mine':'Person One,Person Two','names':'["Team B"]','theirs':'["Person One"]'})
    b2=N.branch(f,c,'Is somebody in another team?','Yes, in another team',[[cond(c,14,'n','n',2,'2',[{'value':'0'}],'102')]],'Nobody')
    g=f.add(b2[0],SUB,'They leave each of those teams',ws=T)
    f.set(g,{'appId':T,'appType':1,'selectNodeId':m,'executeType':2,'subProcessId':'','subProcessName':SUBN,'nextExecute':True,'executeAllCount':50000,'fields':[]})
    sub=f.d(g)['subProcessId']; print('SUB',sub); open('laneA/g2sub.id','w').write(sub)
    k=f.add(g,CC,'Say which teams changed')
    f.set(k,{'appType':1,'sendContent':f'${c}-text$','accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleTypeId':0,'roleName':'Initiator','avatar':'','count':0,'controlType':26,'flowNodeType':100,'appType':100}],'showTitle':True})
    f.show(); print(json.dumps({x:y for x,y in f.d(g).items() if y not in (None,'',[],{},False,0)},ensure_ascii=False)[:900])
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
