from fixlib import *
from fixlib import _ws
# value of goods already received, when a posted bill is matched
f=Flow('6b2b9b63f628c04aa36cd339','PURCHASE-B9','purchase')
try:
    IL=ws_id('Invoice Lines'); START_=f.id('A bill line is made or changed')
    b=f.add('It counts what was billed',BRANCH,'Is its bill posted already?')
    f.show()
    kids=[i for i in f.added if f.nodes[i]['type']==PATH]
    y,n=kids[0],kids[1]
    c={"nodeId":START_,"nodeName":"A bill line is made or changed","nodeType":0,"appType":1,"filedId":"6aaa2c18e43d174ab3749df4","filedValue":"Status","filedTypeId":11,"conditionId":"9","conditionValues":[{"value":{"key":"4524c691-8ce2-46bf-8a27-c2a857379a81","value":"Posted"}}]}
    f.set(y,{'name':'Posted','operateCondition':[[c]]}); f.set(n,{'name':'Not posted'})
    sp=f.add(y,SUB,'The goods received get their value',ws=IL)
    f.set(sp,{'appId':IL,'appType':1,'selectNodeId':START_,'executeType':3,'subProcessId':'6b2b5d9de4b29d3f7d413723','subProcessName':'Purchase Sub - One bill line gives the goods received their value','nextExecute':True,'fields':[],'subProcessVariables':[]})
    f.show(); f.diff()
    print(json.dumps(f.d(sp),ensure_ascii=False)[:700]); print(json.dumps(f.d(y),ensure_ascii=False)[:900])
    if sys.argv[1:]==['go']: f.publish([f.nodes[i]['name'] for i in f.added if f.nodes[i].get('name')],'A posted bill that is matched with its order gives the goods received their value')
    else: f.drop()
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
