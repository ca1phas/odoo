from fixlib import *
from fixlib import _fn,_wf
SML='6ac323960e590eb436fe2dd9'; SC='6b0f28fa5a6894d504035cca'; UN='6b0f28fd5a6894d504035ccc'; PK='6ac3239c0e590eb436fe2de8'; QT='6ac3239c0e590eb436fe2de4'; TR='6ac327555e337edf2bf1bfb4'
f=Flow('6ac5a9a7a7d67805999c1b2e','WMSC-B2','wms')
try:
    cl=f.id('Clear Validation'); cur=f.id('Current')
    t0=f.d('Barcode rules - line not fully scanned')['conditions'][0]     # Transfer, Quantity > 0, Unscanned > 0
    t1=f.d('Barcode rules - a scanned line')['conditions'][0]             # Transfer, Scanned > 0
    def own(cs,n,act='406',nt=7):
        cs=copy.deepcopy(cs)
        for c in cs: c.update(nodeId=n,actionId=act,nodeType=nt)
        return cs
    def tick(n,cid,act,nt): return {'nodeId':n,'nodeName':'','nodeType':nt,'appType':1,'actionId':act,'filedId':PK,'filedValue':'Picked','filedTypeId':36,'enumDefault':0,'sourceType':0,'conditionId':cid,'conditionValues':[]}
    # a line that was scanned and not taken over yet, but only when something of the transfer is not scanned
    a=f.add(cl,SEARCH,'Scanned - something not scanned yet',action='406',ws=SML)
    f.set(a,lambda d:d.update(appId=SML,appType=1,actionId='406',executeType=2,conditions=[own(t0,a)+[tick(a,'30','406',7)]],filters=[]))
    b=f.add(a,BRANCH,'Scanned - something not scanned?',extra={'gatewayType':2}); 
    ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] in f.added]; assert len(ps)==2,ps
    yes=[[{'nodeId':a,'nodeName':'','nodeType':7,'appType':1,'actionId':'406','filedId':'rowid','filedValue':'Record ID','filedTypeId':2,'enumDefault':0,'sourceType':0,'conditionId':'7','conditionValues':[]}]]
    f.set(ps[0],lambda d:d.update(name='Something is not scanned',operateCondition=yes,conditions=yes)); f.set(ps[1],lambda d:d.update(name='All or no scan',operateCondition=[],conditions=[]))
    m=f.add(ps[0],MANY,'Scanned - the scanned lines',action='400',ws=SML)
    f.set(m,lambda d:d.update(appId=SML,appType=1,actionId='400',filters=[{'spliceType':1,'conditions':[own(t1,m,'400',13)+[tick(m,'30','400',13)]]}]))
    n=f.add(m,SUB,'Scanned - what was scanned is what is done',ws=SML); print({k:v for k,v in f.d(n).items() if v})
    f.set(n,lambda d:d.update(appId=SML,appType=1,selectNodeId=m,executeType=1,nextExecute=True,executeAllCount=50000,subProcessName='Inventory Sub - a scanned line takes the scanned quantity'))
    print({k:v for k,v in f.d(n).items() if v and k!='processList'}); f.show()
    json.dump(dict(a=a,b=b,ps=ps,m=m,n=n,added=sorted(f.added)),open('wmslib/b2.json','w'))
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
