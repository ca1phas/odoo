"""E2E-CRM-B5: a copied opportunity is a new open one in the first stage, as a copied project already is.   python3 fixes/work/financer_crm_b5.py field | build | publish | fill | show"""
import sys; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path[:0]=[R,R+'/fixes/work']
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf, record as _rec
P=f'{R}/fixes/work/financer_crm_b5.json'; J=json.load(open(P)) if os.path.exists(P) else {}
def keep(**k): J.update(k); json.dump(J,open(P,'w'),indent=1)
LE='6aad111de43d174ab374fb5f'; ST='6aacb0f0805aef7032869597'; NAME='CRM - A copied opportunity starts anew'
STAGE,STATUS,ACTIVE,CLOSED,LOST,PROB,NOTE,MERGED='6aad117ce54d2a34fa4e5841','6aad111d7d58b0f44931422b','6aad111d7d58b0f44931422d','6aad111d7d58b0f44931422c','6ab1f6f3e43d174ab37546ac','6ab96d2f805aef703286531b',None,None
FOLD,ACT,SEQ,TEAMS='6aacb148e54d2a34fa4e403c','6b2e1eb9bb0a1fd6d9c6db7c','6aacb148e54d2a34fa4e403b',None
what=sys.argv[1]
def mk(wid):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'E2E-CRM-B5','financer',set(),set(); f.info=dict(name=NAME,version='',by='',on=True); f._read(); f.before={}; f.backup='-'; return f
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'sourceType':0,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def ref(n,name,nt,act,cid,label): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'controlId':cid,'controlName':label,'sourceType':0}
if what=='field':
    w=Sheet('Leads','E2E-CRM-B5','financer')
    if any(c['controlName']=='Its own record (Service)' for c in w.controls): raise SystemExit('it is there')
    m=dict(Sheet('Projects').c('Its own record (Service)')); say({k:v for k,v in m.items() if v not in (None,'',[],{},False,0)})
    b={k:m[k] for k in ('controlName','type','enumDefault','fieldPermission','advancedSetting','desc','hint','size','required','unique') if k in m}; b.update(alias='x_lead__own',attribute=0)
    keep(own=w.add([b],'hidden helper field: which opportunity this is, so that a copy is known')['Its own record (Service)'])
OWN=J.get('own')
if what=='build':
    L=Sheet('Leads'); note,merged=L.c('Closing Note')['controlId'],L.c('Merged Into')['controlId']; team=L.c('Sales Team')['controlId']; tm=Sheet('Stages') if 'Stages' in __import__('fixlib')._menu else None
    old=_fn.get_node_detail(s,'6b2deed3e4b29d3f7dbd4da5','6b2deee1ffa867db9147c4a6',7); old=old.get('data',old); assert old['appId']==ST,old['appId']
    if not J.get('wf'):
        r=_wf.create_process(s,'',NAME,relation_id=APP,relation_type=2,start_event_app_type=1,explain='When an opportunity is copied, the copy starts as a new open one: in the first stage of its sales team, not won or lost, without a closing day.'); keep(wf=r['id'],start=r['triggerNodeId'])
    f=mk(J['wf']); st=J['start']; SN='An opportunity is made'
    f.set(st,dict(name=SN,appId=LE,appType=1,triggerId='1',assignFieldIds=[],operateCondition=[]))
    def br(after,name,yes,conds,no='No'):
        had=set(f.nodes); f.add(after,BRANCH,name,None,extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]; assert len(p)==2; f.set(p[0],dict(name=yes,conditions=conds,operateCondition=conds)); f.set(p[1],dict(name=no)); f._read(); return p
    y,n=br(st,'Is it a copy?','Yes: it names the first one',[[cond(st,SN,0,'',OWN,'Its own record (Service)',2,'7',en=2)]])
    val=lambda i,t,v,en=0:dict(fieldId=i,type=t,enumDefault=en,fieldValue=v); clr=lambda i,t,en=0:dict(fieldId=i,type=t,enumDefault=en,fieldValue='',isClear=True)
    own=dict(val(OWN,2,f'${st}-rowid$',2))
    u=f.add(n,ACTION,'Note which record it is',action='2',ws=LE); f.set(u,dict(appId=LE,appType=1,actionId='2',selectNodeId=st,fields=[own]))
    a,b=br(y,'Has it a sales team?','Yes',[[cond(st,SN,0,'',team,'Sales Team',29,'7',en=1)]])
    def anew(path,name,filters,title):
        q=f.add(path,SEARCH,name,action='406',ws=ST); t=json.loads(json.dumps(filters).replace('6b2deee1ffa867db9147c4a6',q).replace('The first stage the team has',name).replace('6b2deed3e4b29d3f7dbd4da6',st).replace('The sales team is given or changed',SN))
        f.set(q,dict(appId=ST,appType=1,actionId='406',executeType=2,filters=t,sorts=[dict(controlId=SEQ,controlType=6,isAsc=True),dict(controlId='ctime',controlType=16,isAsc=True)]))
        e=f.add(q,ACTION,title,action='2',ws=LE); f.set(e,dict(appId=LE,appType=1,actionId='2',selectNodeId=st,fields=[
            dict(fieldId=STAGE,type=29,enumDefault=1,nodeId=q,nodeName=name,nodeTypeId=7,nodeAppType=1,nodeActionId='406',fieldValueId='rowid',fieldValueName='Record ID',fieldValueType=2,sourceType=0,fieldValue=''),
            val(STATUS,9,'cf65306f-f6de-40a1-8572-c16701052eee'),val(ACTIVE,36,'1'),val(PROB,6,'0'),clr(CLOSED,16),clr(LOST,29,1),clr(note,2),clr(merged,29,1),own])); return e
    F=old['filters']; one=[dict(F[0],conditions=[g for x in F for g in x['conditions'] if not any(c['conditionId']=='33' for c in g)][:1])]
    anew(a,'The first stage the team has',F,'It starts anew'); anew(b,'The first stage',one,'It starts anew, without a team')
    f._read(); f.show(); ok,t=f.check(); say('valid',ok,'' if ok else t[:900])
if what=='publish':
    f=mk(J['wf']); ok,t=f.check()
    if not ok: raise SystemExit(t[:600])
    r=_wf.publish(s,J['wf'],True); say('published',(r or {}).get('isPublish')); i=wf_info(J['wf']); say(i); change_log(kind='new workflow',id=J['wf'],name=i['name'],finding='E2E-CRM-B5',lane='financer',steps=[r['name'] for r in f.rows],what='A copied opportunity starts as a new open one in the first stage',before='',after=i['version'],backup='')
if what=='show': mk(J['wf']).show()
