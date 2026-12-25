from lib import *
from lib import _wf,_fn
exec(open('lb/tr2.py').read().split("X=pbp(")[0].split("from lib import _wf,_fn")[1])
X=pbp('trial3','TEST UAT WMS trial - an empty value in a link field'); f=mk(X); st=next(i for i,r in f.nodes.items() if r['type']==0)
c={"controlId":"","controlName":"n","desc":"","type":2,"options":[],"required":False,"enumDefault":0,"enumDefault2":0,"fieldPermission":"1","dot":0,"alias":"","workflowDefaultValue":"","hide":False,"attribute":0,"sourceControlType":0,"unit":"","processVariableType":1,"originalType":0}
CON='6ac313b75e337edf2bf1ba05'; OWN='6ac3275b896787ba36304b40'; CAR='6b2529cbee32e0febcedbe51'
if len(f.nodes)<4:
    s.workflow_call('flowNode/saveNode',{'processId':X,'nodeId':st,'flowNodeType':0,'name':'PBP','appType':17,'appId':X,'controls':[c]})
    def fnd(after,nm,val):
        n=f.add(after,SEARCH,nm,action='406',ws=TR); f.set(n,{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,nm,7,'406','6ac313b75e337edf2bf1ba04','Reference',33,'1',[const(val)])]]}]}); return n
    a=fnd(st,'The transfer','URY/STOR/03852'); z=fnd(a,'A transfer that is not there','NOT/THERE/1')
    u=f.add(z,ACTION,'Two empty values',action='2',ws=TR)
    def rf(fid,n,nm,src,lab,ty=29): return {'fieldId':fid,'type':ty,'enumDefault':1,'nodeAppType':1,'nodeAppId':TR,'nodeId':n,'sureNodeId':n,'nodeName':nm,'nodeTypeId':7,'nodeActionId':'406','fieldValueId':src,'fieldValueName':lab,'fieldValueType':str(ty),'fieldValue':''}
    f.set(u,{'appId':TR,'appType':1,'actionId':'2','selectNodeId':a,'executeType':0,'fields':[rf(OWN,z,'A transfer that is not there',CON,'Contact'),rf(CAR,a,'The transfer','6b2a9610bb0a1fd6d9c222a2','Package')]}); f.show()
r=_wf.publish(s,X,True); print(r.get('isPublish'),r.get('processWarnings'))
