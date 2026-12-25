from lib import *
from lib import _wf,_fn
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
def pbp(key,name):
    if key in F: return F[key]
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','pbp','-n',name,'-d','A trial of 25 December 2026. It may be deleted.'],capture_output=True,text=True); d=json.loads(r.stdout); d=d.get('data',d); F[key]=d['id']; sv(); return F[key]
X=pbp('trial2','TEST UAT WMS trial - a transfer looks for stock'); f=mk(X); st=next(i for i,r in f.nodes.items() if r['type']==0)
c={"controlId":"","controlName":"n","desc":"","type":2,"options":[],"required":False,"enumDefault":0,"enumDefault2":0,"fieldPermission":"1","dot":0,"alias":"","workflowDefaultValue":"","hide":False,"attribute":0,"sourceControlType":0,"unit":"","processVariableType":1,"originalType":0}
if len(f.nodes)<4:
    s.workflow_call('flowNode/saveNode',{'processId':X,'nodeId':st,'flowNodeType':0,'name':'PBP','appType':17,'appId':X,'controls':[c]})
    d=_fn.get_node_detail(s,X,st,0); d=d.get('data',d); pid=d['controls'][0]['controlId']; F['n2']=pid; sv()
    n=f.add(st,SEARCH,'The transfer',action='406',ws=TR); f.set(n,{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,'The transfer',7,'406','6ac313b75e337edf2bf1ba04','Reference',33,'1',[ref(st,'PBP',0,'',pid,'n',17)])]]}]})
    x=f.add(n,SUB,'It looks for stock',ws=TR); f.set(x,{'appId':TR,'appType':1,'selectNodeId':n,'executeType':2,'subProcessId':'6afc6b3d13d72f8ee4cd4ee6','subProcessName':'Inventory Sub - check availability','nextExecute':True,'fields':[],'executeAllCount':50000})
    f.show()
r=_wf.publish(s,X,True); print(r.get('isPublish'),r.get('processWarnings')); print(wf_info(X))
