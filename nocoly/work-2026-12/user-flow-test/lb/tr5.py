import sys
from lib import *
from lib import _wf,_fn
exec(open('lb/tr2.py').read().split("X=pbp(")[0].split("from lib import _wf,_fn")[1])
LT='6ac327555e337edf2bf1bfb4'; LL='6ac327555e337edf2bf1bfaa'; NAMER='6b2e2e46e4b29d3f7dec72d3'
X=pbp('trial5','TEST UAT WMS trial - every lot line of a transfer is named on its order'); f=mk(X); st=next(i for i,r in f.nodes.items() if r['type']==0)
c={"controlId":"","controlName":"n","desc":"","type":2,"options":[],"required":False,"enumDefault":0,"enumDefault2":0,"fieldPermission":"1","dot":0,"alias":"","workflowDefaultValue":"","hide":False,"attribute":0,"sourceControlType":0,"unit":"","processVariableType":1,"originalType":0}
if len(f.nodes)<4:
    s.workflow_call('flowNode/saveNode',{'processId':X,'nodeId':st,'flowNodeType':0,'name':'PBP','appType':17,'appId':X,'controls':[dict(c,controlName='transfer')]})
    d=_fn.get_node_detail(s,X,st,0); d=d.get('data',d); pid=d['controls'][0]['controlId']
    a=f.add(st,SEARCH,'The transfer',action='406',ws=TR); f.set(a,{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(a,'The transfer',7,'406','6ac313b75e337edf2bf1ba04','Reference',33,'1',[ref(st,'PBP',0,'',pid,'transfer',17)])]]}]})
    l=f.add(a,MANY,'Its lines with a lot',action='400',ws=SML); f.set(l,{'appId':SML,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[[cond(l,'Its lines with a lot',13,'400',LT,'Transfer',29,'33',[ref(a,'The transfer',7,'406','rowid','Record ID')],1),cond(l,'Its lines with a lot',13,'400',LL,'Lot/Serial Number',29,'31',en=1)]]}],'executeType':2})
    x=f.add(l,SUB,'Each lot is named on the order',ws=SML); f.set(x,{'appId':SML,'appType':1,'selectNodeId':l,'executeType':2,'subProcessId':NAMER,'subProcessName':'Manufacturing Sub - A lot is named on its order','nextExecute':True,'fields':[],'executeAllCount':50000})
    f.show()
r=_wf.publish(s,X,True); print(r.get('isPublish'),r.get('processWarnings'))
