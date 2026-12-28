"""E2E-CRM-B5, the same gap elsewhere: a copied record starts anew, as a copied project does.   python3 fixes/work/financer_copies.py <worksheet> field | build | publish
   A hidden field holds the record's own id. A new record that holds another id was made with Copy: it is put back to what Odoo gives a copy, and gets its own id."""
import sys; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path[:0]=[R,R+'/fixes/work']
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
P=f'{R}/fixes/work/financer_copies.json'; J=json.load(open(P)) if os.path.exists(P) else {}
MARK='Its own record (Service)'; SN='A record is made'
clr=lambda i,t,en=0:dict(fieldId=i,type=t,enumDefault=en,fieldValue='',isClear=True); val=lambda i,t,v,en=0:dict(fieldId=i,type=t,enumDefault=en,fieldValue=v)
C={'Tasks':dict(alias='x_task__own',word='task',name='Project - A copied task starts anew',explain='When a task is copied, the copy is a new open task: in progress, not archived, without a deadline. It keeps its stage, project and people.',
     sets=[val('6b201cbbe65be97d2483892a',11,'1a0fd62f-fe75-4c8b-96fc-d9d11d2fa7b9'),clr('6b201cbbe65be97d2483892f',16),val('6b2b9279bb0a1fd6d9c45795',36,'0'),val('6b2b9279bb0a1fd6d9c45796',36,'0'),clr('6b2a014560452c88e554e8e9',29,1)]),
   'Milestones':dict(alias='x_milestone__own',word='milestone',name='Project - A copied milestone starts anew',explain='When a milestone is copied, the copy is not reached yet and has no deadline.',
     sets=[val('6b29200d60452c88e554ac01',36,'0'),clr('6b29200d60452c88e554ac02',15),clr('6b29200d60452c88e554ac00',15)]),
   'Maintenance Requests':dict(alias='x_request__own',word='request',name='Maintenance - A copied request starts anew',explain='When a maintenance request is copied, the copy is a new open request in the first stage, without a close date.',
     stage=('6b2a5e3960452c88e55597c5','6b2a5e30ee32e0febcf064b8'),sets=[val('6b2a5e3960452c88e55597c7',11,'bf9cbd86-fd15-533e-8a4d-97f16501379d'),clr('6b201b64a62994a5e39a451a',15)])}
ws,what=sys.argv[1],sys.argv[2]; c=C[ws]; W=ws_id(ws); j=J.setdefault(ws,{})
def keep(**k): j.update(k); json.dump(J,open(P,'w'),indent=1)
def mk(wid):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'E2E-CRM-B5','financer',set(),set(); f.info=dict(name=c['name'],version='',by='',on=True); f._read(); f.before={}; f.backup='-'; return f
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'sourceType':0,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def is_copy(st,own,sn=SN): return [[cond(st,sn,0,'',own,MARK,2,'7',en=2),cond(st,sn,0,'',own,MARK,2,'2',[{'nodeId':st,'nodeName':sn,'nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0}],en=2)]]
if __name__=='__main__' and what=='field':
    w=Sheet(ws,'E2E-CRM-B5','financer')
    if any(x['controlName']==MARK for x in w.controls): raise SystemExit('it is there')
    m=Sheet('Projects').c(MARK); b={k:m[k] for k in ('controlName','type','enumDefault','fieldPermission','advancedSetting','size') if k in m}; b.update(alias=c['alias'],attribute=0,desc=f"Which {c['word']} this is. A copy is recognised by it.")
    own=w.add([b],'hidden helper field: which record this is, so that a copy is known')[MARK]; w.change({MARK:{'hint':''}},'the field is made known') if False else None; keep(own=own)
if __name__=='__main__' and what=='build':
    own=j['own']
    if not j.get('wf'): r=_wf.create_process(s,'',c['name'],relation_id=APP,relation_type=2,start_event_app_type=1,explain=c['explain']); keep(wf=r['id'],start=r['triggerNodeId'])
    f=mk(j['wf']); st=j['start']; sn=f"A {c['word']} is made"; f.set(st,dict(name=sn,appId=W,appType=1,triggerId='1',assignFieldIds=[],operateCondition=[]))
    f.add(st,BRANCH,'Is it a copy?',None,extra={'gatewayType':2}); y,n=[r['id'] for r in f.rows if r['type']==PATH]; k=is_copy(st,own,sn); f.set(y,dict(name='Yes: it names the first one',conditions=k,operateCondition=k)); f.set(n,dict(name='No')); f._read()
    mine=val(own,2,f'${st}-rowid$',2); u=f.add(n,ACTION,'Note which record it is',action='2',ws=W); f.set(u,dict(appId=W,appType=1,actionId='2',selectNodeId=st,fields=[mine])); at=y; sets=list(c['sets'])
    if c.get('stage'):
        fld,sws=c['stage']; q=f.add(y,SEARCH,'The first stage',action='406',ws=sws); o=json.loads(json.dumps(j['stage_search']).replace(j['stage_node'],q).replace(j['stage_name'],'The first stage'))
        f.set(q,dict(appId=sws,appType=1,actionId='406',executeType=2,**o)); at=q
        sets.insert(0,dict(fieldId=fld,type=29,enumDefault=1,nodeId=q,nodeName='The first stage',nodeTypeId=7,nodeAppType=1,nodeActionId='406',fieldValueId='rowid',fieldValueName='Record ID',fieldValueType=2,sourceType=0,fieldValue=''))
    e=f.add(at,ACTION,'It starts anew',action='2',ws=W); f.set(e,dict(appId=W,appType=1,actionId='2',selectNodeId=st,fields=sets+[mine])); f._read(); f.show(); ok,t=f.check(); say('valid',ok,'' if ok else t[:900])
if __name__=='__main__' and what=='publish':
    f=mk(j['wf']); ok,t=f.check()
    if not ok: raise SystemExit(t[:600])
    r=_wf.publish(s,j['wf'],True); i=wf_info(j['wf']); say('published',(r or {}).get('isPublish'),i); change_log(kind='new workflow',id=j['wf'],name=i['name'],finding='E2E-CRM-B5',lane='financer',steps=[r['name'] for r in f.rows],what=c['explain'],before='',after=i['version'],backup='')
