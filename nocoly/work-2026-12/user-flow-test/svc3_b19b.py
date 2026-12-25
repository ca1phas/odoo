from fixlib import *
from fixlib import _fn
from hap_cli.core import workflow as wf
PR=ws_id('Projects'); F=json.load(open('svc3_b19.json')); OWN=F['Its own record (Service)']; ISC=F['Is a copy (Service)']
N='Project - A copied project stands on its own'
if not os.path.exists('svc3_b19.id'):
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','A project made with Copy gets its own analytic account, and copies of the milestones and tasks of the first one. Dates, order and progress start empty.'],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); wid=d.get('id') if isinstance(d,dict) else d; open('svc3_b19.id','w').write(wid)
wid=open('svc3_b19.id').read().strip(); print('WID',wid)
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'PRJ-B19','service',set(),set(); f.info=dict(name=N); f._read()
C={c['controlName']:c for c in Sheet('Projects','PRJ-B19','service').controls}
st=next(i for i,r in f.nodes.items() if r['type']==0)
_fn.save_node(s,wid,st,0,{'appId':PR,'appType':1,'triggerId':'1','assignFieldIds':[],'operateCondition':[],'returns':[]},name='A project is made'); f._read(); print({k:f.d(st).get(k) for k in('triggerId','appId')})
if len(f.nodes)==1:
    b=f.add(st,BRANCH,'Is it a copy?',extra={'gatewayType':2})
    p=[r['id'] for r in f.rows if r['type']==PATH]
    con=[[{'nodeId':st,'nodeName':'A project is made','nodeType':0,'appType':1,'actionId':'','filedId':OWN,'filedValue':'Its own record (Service)','filedTypeId':2,'enumDefault':2,'conditionId':'7','conditionValues':[]}]]
    f.set(p[0],lambda d:d.update(name='Yes: it names the first one',operateCondition=con,conditions=con)); f.set(p[1],lambda d:d.update(name='No',operateCondition=[],conditions=[]))
    q=f.add(p[0],SEARCH,'The project it was copied from',action='406',ws=PR)
    c=[{'nodeId':q,'nodeName':'The project it was copied from','nodeType':7,'appType':1,'actionId':'406','filedId':'rowid','filedValue':'Record ID','filedTypeId':2,'enumDefault':0,'conditionId':'1','conditionValues':[{'nodeId':st,'nodeName':'A project is made','nodeType':0,'appType':1,'controlId':OWN,'controlName':'Its own record (Service)','sureNodeId':st}]}]
    f.set(q,{'appId':PR,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[c]}],'executeType':2})
    clr=lambda n:{'fieldId':C[n]['controlId'],'type':C[n]['type'],'enumDefault':C[n].get('enumDefault',0),'fieldValueType':C[n]['type'],'isClear':True}
    val=lambda n,v:{'fieldId':C[n]['controlId'],'type':C[n]['type'],'enumDefault':C[n].get('enumDefault',0),'fieldValue':v}
    u=f.add(q,ACTION,'It starts on its own',action='2',ws=PR)
    fs=[{'fieldId':C['Template']['controlId'],'type':29,'enumDefault':1,'nodeAppType':1,'nodeAppId':PR,'nodeId':q,'sureNodeId':q,'fieldValueId':'rowid','nodeName':'The project it was copied from','fieldValueName':'Record ID','nodeTypeId':7,'nodeActionId':'406'}]
    fs+=[clr(n) for n in('Copied from the template (Service)','Analytic Account','Start Date','Expiration Date','Sales Order Item','Order line it was on (Service)','Sales Order','Made for (Service)','Favourite of')]
    fs+=[val('Status','1226836e-98bc-5e27-baca-517053d93e12'),val('Last progress','0'),val('Time Spent, all (Service)','0'),val('Many Items (Service)','0'),val('Is a copy (Service)','1'),val('Its own record (Service)',f'${st}-rowid$')]
    f.set(u,{'appId':PR,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':fs})
    o=f.add(p[1],ACTION,'Note which record it is',action='2',ws=PR)
    f.set(o,{'appId':PR,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[val('Its own record (Service)',f'${st}-rowid$')]})
f.show()
names={c['controlId']:n for n,c in C.items()}
for n in ('It starts on its own','Note which record it is'): print(n,[(names.get(x['fieldId']),x.get('fieldValue') or x.get('fieldValueId') or ('CLEAR' if x.get('isClear') else '')) for x in f.d(n)['fields'] if x.get('fieldValue') or x.get('fieldValueId') or x.get('isClear')])
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',wid,'-a',APP],capture_output=True,text=True); print(r.stdout[-400:],r.stderr[-300:])
