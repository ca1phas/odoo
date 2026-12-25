import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/laneA')
from lib import *
from hap_cli.core import workflow as _wf, flow_node as _fn
import r5_new as N
W=Sheet('Sales Teams','CRM-G2','crm'); M=W.c('Members')['controlId']; T=W.id
wid=open('laneA/g2sub.id').read().strip(); NAME='CRM Sub - Who is in a saved sales team leaves another team'
_wf.rename_process(s,wid,NAME) if len(__import__('inspect').signature(_wf.rename_process).parameters)==3 else print(__import__('inspect').signature(_wf.rename_process))
v={"controlId":"team","controlName":"team","desc":"The team that was saved (its record)","type":2,"options":[],"required":False,"enumDefault":0,"enumDefault2":0,"dot":0,"hide":False,"attribute":0,"sourceControlType":0,"unit":"","processVariableType":0,"originalType":0}
print('vars',str(_wf.save_process_config(s,wid,{'isSaveVariables':True,'processVariables':[v]}))[:150]); print([(x['controlId'],x['controlName']) for x in _wf.get_process_config(s,wid)['processVariables']])
_wf.save_process_config(s,wid,{'triggerType':2,'processIds':[]}); c=_wf.get_process_config(s,wid); print('trigger',c.get('triggerType'),[x['controlId'] for x in c['processVariables']])
f=reopen(wid); print(f.info); f.show()
try:
    P={'nodeId':'6038a1cbf18158039fb40e68','nodeName':'This process parameter','nodeType':100,'appType':102,'actionId':'','controlId':c['processVariables'][0]['controlId'],'controlName':'team','sourceType':0}
    q=N.search(f,f.st,'The saved team',T,[('rowid','Record ID',2,'1',[P])])
    u=f.add(q,ACTION,'Its members leave this team',action='2',ws=T)
    f.set(u,{'appId':T,'appType':1,'actionId':'2','selectNodeId':f.st,'executeType':0,'fields':[fv(M,26,q,7,M,'Members','406',T,enumDefault=1,addType=2,nodeName='The saved team',fieldValueType='26')]})
    x=f.d(q); print(json.dumps(x['filters'])[:900]); print(json.dumps(f.d(u)['fields'])[:900])
except BaseException as e:
    import traceback; traceback.print_exc()
unlock(wid)
