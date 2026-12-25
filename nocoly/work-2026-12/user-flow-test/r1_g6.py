from fixlib import *
from fixlib import _rel_ids,_sig,_keys,_ws
from hap_cli.core.app_creator.fields import reverse_relation_control
L=('SVC-G6','service'); w=Sheet('Maintenance Teams',*L); q=Sheet('Maintenance Requests'); C={c['controlName']:c for c in q.controls}
REV=C['Team']['sourceControlId']; MR=q.id
if not [c for c in w.controls if c['controlId']==REV]:
    lock(w.id,*L)
    try:
        b=w._backup('fields',w.controls); q._backup('fields',q.controls); before={c['controlId']:_sig(c) for c in w.controls}; qb={c['controlId']:_sig(c) for c in q.controls}
        show=[C[x]['controlId'] for x in('Subjects','Equipment','State','Priority','Scheduled Date','Technicians')]
        n=reverse_relation_control('Maintenance',source_worksheet_id=MR,forward_control_id=C['Team']['controlId'],placeholder_id=REV,multi=True,display='tab_table',show_control_ids=show)
        n.update(controlId=REV,controlName='Requests',sourceControlId=C['Team']['controlId'],sourceControlType=6,enumDefault=2,row=5,col=0,size=12,fieldPermission='101',alias='request_ids',desc="The maintenance requests of this team.",strDefault='000')
        n['advancedSetting']={**(n.get('advancedSetting') or {}),'showtype':'2','allowlink':'1','searchrange':'1','allowdelete':'1','allowexport':'0','allowedit':'1','showquick':'1','sorttype':'zh'}
        r=_ws.save_controls(s,w.id,_rel_ids(copy.deepcopy(w.controls))+[n],version=w.version)
        if isinstance(r,dict) and r.get('code') not in (None,1): raise Stop('refused '+json.dumps(r)[:300])
        w.load(); q.load(); print('teams changed',[c['controlName'] for c in w.controls if before.get(c['controlId'])!=_sig(c)],'requests changed',[(c['controlName'],_keys(qb.get(c['controlId'],{}),_sig(c))[:3]) for c in q.controls if qb.get(c['controlId'])!=_sig(c)])
        change_log(kind='new fields',id=w.id,name=w.name,finding=L[0],lane=L[1],steps=['Requests'],what='the requests of the team, reverse of Team on Maintenance Requests',backup=b)
    finally: unlock(w.id)
print([(c['controlName'],c['controlId'],c['sourceControlId'],c['showControls']) for c in w.controls if c['type']==29])
S={o['value']:o['key'] for o in C['State']['options']}; PR={o['value']:o['key'] for o in C['Priority']['options']}
def fl(cid,t,ft,vals=()): return {"controlId":cid,"dataType":t,"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":"","values":list(vals),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":0}
op=fl(C['State']['controlId'],11,51,[S['In Progress'],S['Changes Requested'],S['Approved']]); D=C['Scheduled Date']['controlId']
T={k:v for k,v in Sheet('Projects').c('Closed Task Count').items() if k not in('controlId',)}
want=[('To Do','todo_request_count','Open requests of this team: neither done nor cancelled.',[op],2,0,4),
('Scheduled','todo_request_count_date','Open requests with a scheduled date.',[op,fl(D,16,8)],2,1,4),
('Unscheduled','todo_request_count_unscheduled','Open requests without a scheduled date.',[op,fl(D,16,7)],2,2,4),
('High Priority','todo_request_count_high_priority','Open requests with high priority.',[op,fl(C['Priority']['controlId'],11,51,[PR['High']])],3,0,4),
('Blocked','todo_request_count_block','Open requests that wait for changes (state Changes Requested).',[fl(C['State']['controlId'],11,51,[S['Changes Requested']])],3,1,4)]
have={c['controlName'] for c in w.controls}; new=[]
for n,al,ds,f,row,col,size in want:
    if n in have: continue
    c=copy.deepcopy(T); c.update(controlName=n,alias=al,desc=ds,dataSource=f'${REV}$',sourceControlId=C['Subjects']['controlId']); c['advancedSetting']={'roundtype':'2','sorttype':'zh','filters':json.dumps(f)}; new.append(c)
if new: w.add(new,'the counts of the team card')
w.change({n:{'row':row,'col':col,'size':size,'fieldPermission':'101'} for n,_,_,_,row,col,size in want},'place of the counts')
