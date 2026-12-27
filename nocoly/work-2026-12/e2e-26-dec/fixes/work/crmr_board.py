"""E2E-PRJ-B4: a task of a project template is not on the assignee's own board.   python3 fixes/work/crmr_board.py fields | fill | view"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('Personal Stages','E2E-PRJ-B4','crmr'); by={c.get('alias'):c for c in w.controls}; src=w.c('Task archived (Service)')
NEW=(('x_task__is_template','Task is a template (Service)','6b2acc8260452c88e555b7cf'),('x_task__project_is_template','Project is a template (Service)','6b2acc8260452c88e555b7d2'),('x_task__main_is_template','Main task is a template (Service)','6b2acc8560452c88e555b7df'))
if sys.argv[1]=='fields':
    print({k:v for k,v in src.items() if v not in (None,'',[],{},False) and k not in ('relationControls','sourceControl')})
    l=[{**{k:v for k,v in src.items() if k in ('type','dataSource','strDefault','enumDefault','enumDefault2','fieldPermission','advancedSetting','size','sourceControlType','dot','attribute','unit')},'controlName':n,'alias':a,'sourceControlId':i} for a,n,i in NEW if a not in by]
    if l: w.add(l,'Hidden look-ups: is the task, its project or its main task a template')
    for a,n,i in NEW: c=[c for c in w.controls if c.get('alias')==a][0]; print(a,c['controlId'],c['type'],c['controlName'],c.get('sourceControlId')==i,c.get('strDefault'),c.get('sourceControlType'),c.get('fieldPermission'))
if sys.argv[1]=='fill':
    ids=[by[a]['controlId'] for a,_,_ in NEW]
    for v in ('10','00'): w.change({i:(lambda c,v=v: c.update(strDefault=v)) for i in ids},f'the look-ups are worked out on the old records too (strDefault {v})')
if sys.argv[1] in ('view','count'):
    v=w.view('My Tasks'); print(json.dumps(v['filters'],ensure_ascii=False)[:1500] if sys.argv[1]=='view' else '')
    if sys.argv[1]=='view':
        old=[x for x in v['filters'] if x.get('controlId')==src['controlId'] ]; assert len(old)==1,old
        ids=[by[a]['controlId'] for a,_,_ in NEW]; have=[x.get('controlId') for x in v['filters']]
        i=v['filters'].index(old[0]); v['filters'][i+1:i+1]=[{**copy.deepcopy(old[0]),'controlId':c} for c in ids if c not in have]; w.save_view(v,['filters'],'Tasks of a template are on nobody’s own board')
    l=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'appId':APP,'pageSize':1000,'pageIndex':1,'status':1,'searchType':1,'filterControls':[]}); l=l.get('data') if isinstance(l.get('data'),list) else (l.get('data') or {}).get('data')
    import collections; print(len(l),'records;',{n:dict(collections.Counter(str(x.get(by[a]['controlId']) if a in by else None) for x in l)) for a,n,_ in NEW})
