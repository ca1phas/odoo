import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from collections import Counter
q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id('Projects'),'viewId':ws_id('Projects'),'appId':APP,'pageSize':500,'pageIndex':1,'status':1,'filterControls':[],'sortControls':[],'keyWords':'','isGetWorksheet':False}); d=q.get('data',q); d=d.get('data') if isinstance(d,dict) else d
print(Counter(repr(r.get('6b201ca7050e3b2a11d0d7b2')) for r in d))
A=Sheet('Analytic Lines','PRJ-B5','service'); T=Sheet('Tasks')
c=copy.deepcopy(T.c('Project uses milestones')); [c.pop(k,None) for k in ('sourceControl','controlId')]
PJ=A.c('Project')['controlId']; TS='6b201ca7050e3b2a11d0d7b2'
c.update(controlName='Project records time (Service)',alias='x_project_records_time',dataSource=f'${PJ}$',sourceControlId=TS)
n=A.add([c],'whether the project of the line records time')
L=n['Project records time (Service)']
def ch(x):
    f=json.loads(x['advancedSetting']['filters']); g=copy.deepcopy(f[0]); g['controlId']=TS; f.append(g); x['advancedSetting']['filters']=json.dumps(f)
A.change({'Project':ch},'only projects that record time are offered')
r=A.rule('Hours are booked on a project'); base=copy.deepcopy(r['filters'][0]); l0=base['groupFilters'][0]
def leaf(cid,dt,ft,v): x=copy.deepcopy(l0); x.update(controlId=cid,dataType=dt,filterType=ft,value=v,values=[v] if v else []); return x
base['spliceType']=1; base['groupFilters']=[leaf(L,36,2,'0'),leaf(PJ,29,8,''),leaf('ctime',16,7,'')]
it=copy.deepcopy(r['ruleItems']); it[0]['message']='This project does not record time. Choose another project, or tick Timesheets on it.'
A.save_rule({'name':'Hours go to a project that records time','type':1,'checkType':0,'hintType':0,'filters':[base],'ruleItems':it,'disabled':False},'new hours on a project without Timesheets are refused')
