import sys,json,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from fixlib import *
from fixlib import _ws,_wf
from seven import SEVEN
O=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/buttons/trial.json')); X=Sheet('TEST PT formulas','BUTTONS','dates'); ROW='180fe9be-dd98-466e-aaf4-cf288e90d726'; DESC='6b2ad4f960452c88e555ba8d'
for n in('TEST trial B','TEST trial A'):
    i,p=O[n]; b=[x for x in X.buttons() if x['btnId']==i]
    if b: assert b[0]['name'].startswith(n); print(n,_ws.delete_button(s,X.id,i,app_id=APP)); change_log(kind='button',id=i,name='TEST PT formulas: '+n,finding='BUTTONS',lane='dates',what='my trial button and its workflow deleted, the trial is over',before='')
    q=_wf.get_process_by_id(s,p); q=q.get('data',q); print('   its workflow deleted',q.get('deleted'))
s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':X.id,'appId':APP,'rowId':ROW,'newOldControl':[{'controlId':DESC,'controlName':'Description','type':2,'value':''}],'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','triggerWorkflow':False}); print('buttons left on the test worksheet',[b['name'] for b in X.buttons()])
R=s.api_call('AppManagement','GetRolesWithUsers',{'appId':APP}); R=R.get('data',R) if isinstance(R,dict) else R
def one(r): d=s.api_call('AppManagement','GetRoleDetail',{'appId':APP,'roleId':r['roleId']}); return r['name'],json.dumps(d.get('data',d))
with cf.ThreadPoolExecutor(6) as ex: T=dict(ex.map(one,R))
print(len(T),'roles read; naming a deleted button:',{n:[SEVEN[i][1] for i in SEVEN if i in t and i not in('6ac5be1d5e337edf2bf1f756','6b20d6d96833155b66a66d18')] for n,t in T.items() if any(i in t for i in SEVEN if i not in('6ac5be1d5e337edf2bf1f756','6b20d6d96833155b66a66d18'))} or 'none')
json.dump(T,open('/tmp/claude-0/s/904649822862/scratchpad/buttons/seven_before/roles-after.json','w'),ensure_ascii=False)
