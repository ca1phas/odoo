from fixlib import *
go=sys.argv[1:]==['go']
f=Flow('6b1fb84c37de72479dfafc75','PURCHASE-B10','purchase')
try:
    IL=ws_id('Invoice Lines'); ST=f.id('Subprocess'); n='The bill line of its deposit'
    S=f.add('How much of it, on this document',SEARCH,n,action='406',ws=IL)
    def c(fid,name,t,cond,vals=()): return {"nodeId":S,"nodeName":n,"nodeType":7,"appType":1,"actionId":"406","filedId":fid,"filedValue":name,"filedTypeId":t,"conditionId":cond,"conditionValues":list(vals)}
    f.set(S,lambda d:d.update(appId=IL,appType=1,executeType=2,sorts=[{"controlId":"ctime","controlType":16,"isAsc":True}],filters=[{"spliceType":1,"conditions":[[
      c('6b2a052f60452c88e554e971','Purchase Order Line',29,'33',[{"nodeId":ST,"nodeName":"Subprocess","nodeType":0,"appType":1,"controlId":"rowid","controlName":"Record ID"}]),
      c('6aaa2b81e54d2a34fa4e022d','Product',29,'32')]]}]))
    def ml(d):
        h=[x for x in d['fields'] if x['fieldId']=='6aab42fdbd43f55762c71ed6']; assert len(h)==1 and not h[0]['fieldValue'] and not h[0]['nodeId']
        h[0].update(nodeId=S,sureNodeId=S,nodeAppType=1,nodeAppId=IL,nodeName=n,nodeTypeId=7,nodeActionId='406',fieldValueId='6aab42fdbd43f55762c71ed6',fieldValueName='Account',fieldValueType='29',notEmptyActionField=False)
    f.set('Make the bill line',ml); f.diff()
    if go: f.publish(['Make the bill line',n],'the line that takes a deposit off keeps the account of the deposit')
    else: f.drop()
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
