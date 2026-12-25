import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
B='6b2aa3d14c38d63d3e7f48a8'; T=Sheet('Time Off'); print([T.c(n)['required'] for n in('Employee','Time Off Type')])
bal=Sheet('Time Off Balances'); f=Flow('6b2a75ebfde3866cd82c8b50','HR-B5','hr'); AF=f.id('The request after the checks'); AN='The request after the checks'; N='Have the balance counted again'
def c(ct,src): return {'nodeId':'','nodeName':N,'nodeType':7,'appType':1,'actionId':'421','filedId':ct['controlId'],'filedValue':ct['controlName'],'sourceType':ct.get('sourceControlType') or 0,'filedTypeId':29,'enumDefault':ct.get('enumDefault') or 0,'conditionId':'33','conditionValues':[{'nodeId':AF,'nodeName':AN,'nodeType':7,'appType':1,'actionId':'406','controlId':src['controlId'],'controlName':src['controlName'],'sourceType':src.get('sourceControlType') or 0}]}
try:
    n=f.add(AF,SEARCH,N,None,action='421',ws=B); ca=bal.c('Count again')
    r=f.set(n,dict(appId=B,appType=1,actionId='421',executeType=2,filters=[{'spliceType':1,'conditions':[[c(bal.c('Employee'),T.c('Employee')),c(bal.c('Time Off Type'),T.c('Time Off Type'))]]}],fields=[{'fieldId':ca['controlId'],'type':2,'enumDefault':ca.get('enumDefault') or 0,'fieldValue':'$'+AF+'-utime$ after the checks','isClear':False}]))
    print([(k['filedValue'],k['conditionId'],[v.get('controlName') for v in k['conditionValues']]) for g in r['filters'][0]['conditions'] for k in g],[(z['fieldId'][-6:],z['fieldValue']) for z in r['fields']],r.get('executeType'))
    f.show(); print(f.check()[1][:120])
    if '--publish' in sys.argv: f.publish([N],'After a corrected request was counted and checked, the balance is counted again')
    else: f.drop()
except BaseException:
    import traceback; traceback.print_exc(); f.drop()
