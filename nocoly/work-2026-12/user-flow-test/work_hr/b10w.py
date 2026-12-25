import sys; sys.path.insert(0,'.')
from fixlib import *
W='6b202bbd7b41a95eb722c7ad'; S=Sheet('Employee Versions'); f=Flow('6b2ab348becccd95cf97f512','HR-B10','hr')
NM='The other versions of this contract: the same end'
def c(node,name,nt,act,ct,cid,vals=()):
    return {'nodeId':node,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':ct['controlId'],'filedValue':ct['controlName'],'sourceType':ct.get('sourceControlType') or 0,'filedTypeId':ct['type'],'enumDefault':ct.get('enumDefault') or 0,'conditionId':cid,'conditionValues':list(vals)}
try:
    ST=next(i for i,r in f.nodes.items() if r['type']==0); SN=f.nodes[ST]['name']; last=f.id('Have the employee looked at')
    f.add(last,BRANCH,'Does the contract end?'); f.show()
    p=[i for i,r in f.nodes.items() if r['type']==PATH and i in f.added]; print(p)
    f.set(p[0],{'name':'It has an end','operateCondition':[[c(ST,SN,0,'',S.c('Contract Start Date'),'7'),c(ST,SN,0,'',S.c('Contract End Date'),'7')]]})
    f.set(p[1],{'name':'No end'})
    v=lambda cid,nm:[{'nodeId':ST,'nodeName':SN,'nodeType':0,'appType':1,'actionId':'','controlId':cid,'controlName':nm,'sourceType':0}]
    n=f.add(p[0],MANY,NM,None,action='412',ws=W)
    rid={'controlId':'rowid','controlName':'Record ID','type':2}
    g=[c(n,NM,13,'412',S.c('Employee'),'33',v(S.c('Employee')['controlId'],'Employee')),c(n,NM,13,'412',S.c('Active'),'29'),c(n,NM,13,'412',S.c('Contract Start Date'),'9',v(S.c('Contract Start Date')['controlId'],'Contract Start Date')),c(n,NM,13,'412',rid,'2',v('rowid','Record ID'))]
    e=S.c('Contract End Date')
    r=f.set(n,dict(appId=W,appType=1,actionId='412',execute=True,filters=[{'spliceType':1,'conditions':[g]}],sorts=[{'controlId':'ctime','controlType':16,'isAsc':True}],fields=[{'fieldId':e['controlId'],'type':15,'enumDefault':0,'fieldValue':'','isClear':False,'nodeAppType':1,'nodeId':ST,'nodeAppId':W,'fieldValueId':e['controlId'],'nodeName':SN,'fieldValueName':'Contract End Date','nodeTypeId':0,'sureNodeId':ST}]))
    print([(k['filedValue'],k['conditionId'],len(k['conditionValues'])) for b in r['filters'] for q in b['conditions'] for k in q],[(z['fieldId'][-6:],z.get('fieldValueId','')[-6:]) for z in r['fields']])
    print([(k['filedValue'],k['conditionId']) for q in f.d(p[0]).get('conditions') or f.d(p[0]).get('operateCondition') or [] for k in q])
    f.show(); print(f.check())
    f.publish(['Does the contract end?','It has an end','No end',NM,'分支'],'the end date of a contract is kept the same on all active versions of that contract')
except BaseException as x: print('ERR',repr(x)[:900]); f.drop(); raise
