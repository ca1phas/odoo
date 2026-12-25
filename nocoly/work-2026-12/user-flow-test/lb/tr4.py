import sys
from lib import *
from lib import _wf,_fn
exec(open('lb/tr2.py').read().split("X=pbp(")[0].split("from lib import _wf,_fn")[1])
MO=ws_id('Manufacturing Orders'); LOT=ws_id('Lots & Serial Numbers'); LT='6ac327555e337edf2bf1bfb4'; LL='6ac327555e337edf2bf1bfaa'; LSt='6ac3239c0e590eb436fe2dec'; USED='6b2e2dc1bb0a1fd6d9c6e88e'; MREF='6b200bba6833155b66a63a38'
X=pbp('trial4','TEST UAT WMS trial - the lots of a list of lines go into one field'); f=mk(X); st=next(i for i,r in f.nodes.items() if r['type']==0)
c={"controlId":"","controlName":"n","desc":"","type":2,"options":[],"required":False,"enumDefault":0,"enumDefault2":0,"fieldPermission":"1","dot":0,"alias":"","workflowDefaultValue":"","hide":False,"attribute":0,"sourceControlType":0,"unit":"","processVariableType":1,"originalType":0}
if len(f.nodes)<4:
    s.workflow_call('flowNode/saveNode',{'processId':X,'nodeId':st,'flowNodeType':0,'name':'PBP','appType':17,'appId':X,'controls':[dict(c,controlName='transfer'),dict(c,controlName='mo')]})
    d=_fn.get_node_detail(s,X,st,0); d=d.get('data',d); pid={x['controlName']:x['controlId'] for x in d['controls']}
    a=f.add(st,SEARCH,'The transfer',action='406',ws=TR); f.set(a,{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(a,'The transfer',7,'406','6ac313b75e337edf2bf1ba04','Reference',33,'1',[ref(st,'PBP',0,'',pid['transfer'],'transfer',17)])]]}]})
    m=f.add(a,SEARCH,'The order',action='406',ws=MO); f.set(m,{'appId':MO,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(m,'The order',7,'406',MREF,'Reference',33,'1',[ref(st,'PBP',0,'',pid['mo'],'mo',17)])]]}]})
    l=f.add(m,MANY,'Its lines with a lot',action='400',ws=SML); f.set(l,{'appId':SML,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[[cond(l,'Its lines with a lot',13,'400',LT,'Transfer',29,'33',[ref(a,'The transfer',7,'406','rowid','Record ID')],1),cond(l,'Its lines with a lot',13,'400',LL,'Lot/Serial Number',29,'31',en=1)]]}],'executeType':2})
    k=f.add(l,MANY,'These lots',action='400',ws=LOT); f.set(k,{'appId':LOT,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[[cond(k,'These lots',13,'400','rowid','Record ID',2,'9',[ref(l,'Its lines with a lot',13,'400',LL,'Lot/Serial Number')])]]}],'executeType':2})
    u=f.add(k,ACTION,'They are named on the order',action='2',ws=MO); f.set(u,{'appId':MO,'appType':1,'actionId':'2','selectNodeId':m,'executeType':0,'fields':[{'fieldId':USED,'type':29,'enumDefault':2,'nodeAppType':1,'nodeAppId':LOT,'nodeId':k,'sureNodeId':k,'nodeName':'These lots','nodeTypeId':13,'nodeActionId':'400','fieldValueId':'','fieldValueName':'','fieldValue':''}]})
    f.show()
r=_wf.publish(s,X,True); print(r.get('isPublish'),r.get('processWarnings')); F['trial4']=X; F['p4']={x['controlName']:x['controlId'] for x in (_fn.get_node_detail(s,X,st,0).get('controls') or _fn.get_node_detail(s,X,st,0).get('data',{}).get('controls') or [])}; sv(); print(F['p4'])
