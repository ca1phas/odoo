from fixlib import *
undo('6b2b9b63f628c04aa36cd339','6b2ba0febecccd95cf44090b',lane='purchase',why='the step moved to the sub-process that matches a line: this workflow does not start from Purchase Matching')
f=Flow('6b2a056ae4b29d3f7d259cfb','PURCHASE-B9','purchase')
try:
    IL=ws_id('Invoice Lines'); ST=f.id('Subprocess')
    b=f.add('Note its order line',BRANCH,'Is its bill posted already?')
    y,n=[i for i in f.added if f.nodes[i]['type']==PATH]
    c={"nodeId":ST,"nodeName":"Subprocess","nodeType":0,"appType":1,"filedId":"6aaa2c18e43d174ab3749df4","filedValue":"Status","filedTypeId":11,"conditionId":"9","conditionValues":[{"value":{"key":"4524c691-8ce2-46bf-8a27-c2a857379a81","value":"Posted"}}]}
    f.set(y,{'name':'Posted','operateCondition':[[c]]}); f.set(n,{'name':'Not posted'})
    sp=f.add(y,SUB,'The goods received get their value',ws=IL)
    f.set(sp,{'appId':IL,'appType':1,'selectNodeId':ST,'executeType':3,'subProcessId':'6b2b5d9de4b29d3f7d413723','subProcessName':'Purchase Sub - One bill line gives the goods received their value','nextExecute':True,'fields':[],'subProcessVariables':[]})
    f.show(); f.publish([f.nodes[i]['name'] for i in f.added if f.nodes[i].get('name')],'A posted bill that is matched with its order gives the goods received their value')
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
