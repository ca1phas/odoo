import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b18f2f67550ca82e6c9f859','POS-B12','pos')
try:
    NO='6b19f39c37de72479d9d78db'
    d1=f.d('6b18f306406cffbe8a539a18'); d2=f.d('6b18f30a7550ca82e6ca1123'); print(json.dumps(d2['fields'])[:500])
    a=f.add(NO,ACTION,'Its session, after a change to another kind of method',action='20',ws=d1['appId'])
    f.set(a,{'selectNodeId':d1['selectNodeId'],'fields':d1['fields'],'executeType':2,'relation':True,'appId':d1['appId']})
    b=f.add(a,SUB,"Count again what its old method took",ws=d2['appId'])
    f.set(b,{'appId':d2['appId'],'selectNodeId':a,'executeType':2,'subProcessId':d2['subProcessId'],'nextExecute':True,'fields':d2['fields'],'executeAllCount':d2['executeAllCount']})
    f.show(); x=f.d(b); print({k:x.get(k) for k in ('appId','selectNodeId','subProcessId','fields','executeType','subProcessName')})
    x=f.d(a); print({k:x.get(k) for k in ('appId','selectNodeId','actionId','relation','executeType')}, json.dumps(x['fields'])[:300]); print(f.check())
    if '--go' in sys.argv: f.publish(['Its session, after','Count again what'],'A payment changed from a bank method to another one also counts the bank methods of the session again')
    else: f.drop()
except BaseException as e: print('ERR',repr(e)[:800]); f.drop()
