from fixlib import *
PO='6b1fa949a62994a5e39a2cba'; CR='6b2b7a4ebb0a1fd6d9c3e74a'
f=Flow('6ad9e5b04c214f5981bdde03','PURCHASE-B11',lane='finance'); names=['Make the vendor credit note','Make the new draft']
try:
    for n in names:
        def ch(d):
            i=[k for k,x in enumerate(d['fields']) if x['fieldId']==PO][0]; old=d['fields'][i]; assert not old.get('fieldValueId')
            g=f.id('Get the invoice as it now stands'); new=copy.deepcopy(old); new.update(nodeId=g,sureNodeId=g,nodeAppType=1,nodeAppId='6aa90facf363582dd37a62f7',nodeTypeId=7,nodeActionId='406',sourceType=2,nodeName='Get the invoice as it now stands',notEmptyActionField=False)
            new['fieldValueId']=PO; new['fieldValueName']='Purchase Orders'; d['fields'][i]=new
        f.set(n,ch); print([{k:x.get(k) for k in('nodeId','fieldValueId','nodeAppId','notEmptyActionField')} for x in f.d(n)['fields'] if x['fieldId']==PO])
    f.publish(names,'The credit note of a bill and its new draft take over the Purchase Orders')
except BaseException as e: print('ERR',repr(e)[:400]); f.drop()
