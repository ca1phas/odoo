"""LOST-14: the people in a meeting are told when it is moved (26 Dec 2026, lane crmr).   python3 fixes/work/crmr_moved.py fields | build | look | publish | show"""
import sys, shutil; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path[:0]=[R,R+'/fixes/work',R+'/mail']
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
from crmr_moved_code import NEWS, MAIL
P=f'{R}/fixes/work/crmr_moved.json'; J=json.load(open(P)) if os.path.exists(P) else {}
def keep(**k): J.update(k); json.dump(J,open(P,'w'),indent=1)
NAME='Activities - People are told when a meeting is moved'; ACT='6ab0cfb1805aef703286d929'; APPL='6b2037886833155b66a649f8'; COMP='6ad980d7021d1ae0606cc6d8'; SYS='5d39140d381d42d20db0c4da'
F_START,F_END,F_ALL,F_PLACE,F_LINK='6ab2102be43d174ab3754828','6ab2102be43d174ab3754829','6ab2102be43d174ab375482a','6ab2102be43d174ab375482c','6ab2102be43d174ab375482e'
F_SUM,F_STAT,F_WHO,F_KIND,F_DOC,F_APPL='6ab0cfb1e54d2a34fa4e8285','6ab0cfb1e54d2a34fa4e8288','6ab0cfb1e54d2a34fa4e8287','6b2bb3a560452c88e5580075','6b2b0a824c38d63d3e7f608f','6b2abf9c3c113f17705f9eed'
A_NAME,A_MAIL,A_JOB,A_CO,A_REC='6b2037886833155b66a64a02','6b2037886833155b66a64a04','6b2abd7dbb0a1fd6d9c229c2','6b2abd7dbb0a1fd6d9c229c3','6b2037886833155b66a64a10'; C_NAME,C_MAIL='6ad980d7021d1ae0606cc6d9','6ad98204cf181d9d86338da5'
SN='A meeting is planned or changed'
def mk(wid):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'LOST-14','crmr',set(),set(); f.info=dict(name=NAME,version='',by='',on=True); f._read(); f.before={}; f.backup='-'; return f
def ref(n,name,nt,act,cid,label,st=0,at=1): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':at,'actionId':act,'controlId':cid,'controlName':label,'sourceType':st}
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0,at=1): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':at,'actionId':act,'filedId':fid,'filedValue':label,'sourceType':0,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def code(f,after,name,inputs,src,test):
    n=f.add(after,CODE,name,action='102'); f.set(n,dict(actionId='102',code=src,inputDatas=[dict(name=k,value=v,type=None,nodeId='') for k,v in inputs.items()],maxRetries=1)); f.results(n,test); f._read(); return n
def branch(f,after,name,yes,conds,no='No'):
    had=set(f.nodes); f.add(after,BRANCH,name,None,extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]; f.set(p[0],dict(name=yes,conditions=conds)); f.set(p[1],dict(name=no)); f._read(); return p
def fld(fid,ty,value='',en=0,**k): return dict({'fieldId':fid,'type':ty,'enumDefault':en,'fieldValue':value,'addType':0},**k)
def search(f,after,name,ws,by):
    n=f.add(after,SEARCH,name,action='406',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'406','executeType':2,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[cond(n,name,7,'406','rowid','Record ID',2,'1',[by])] if by else []]}]}); return n
what=sys.argv[1] if len(sys.argv)>1 else ''
if what=='fields':
    w=Sheet('Activities','LOST-14','crmr'); have={c.get('alias'):c['controlId'] for c in w.controls}; new=[]
    st={'sorttype':'zh'}
    for al,c in (('x_activities__meeting_told',dict(controlName='Meeting Told (Service)',type=2,enumDefault=2,advancedSetting={'analysislink':'1','sorttype':'en'})),
                 ('x_activities__to_tell',dict(controlName='To Tell (Service)',type=26,enumDefault=1,userPermission=0,advancedSetting={'usertype':'1','sorttype':'zh'})),
                 ('x_activities__applicant_invited',dict(controlName='Applicant Invited (Service)',type=36,advancedSetting={'showtype':'0','sorttype':'zh','defsource':'[{"cid":"","rcid":"","staticValue":"0"}]'}))):
        if al not in have: new.append(dict(c,alias=al,fieldPermission='011',size=6))
    if new: w.add(new,'Hidden helpers: what the people in a meeting were told last, who is to be told now, and whether the applicant was invited by email')
    have={c.get('alias'):c for c in w.controls}; keep(told=have['x_activities__meeting_told']['controlId'],totell=have['x_activities__to_tell']['controlId'],invited=have['x_activities__applicant_invited']['controlId'])
    for a in ('x_activities__meeting_told','x_activities__to_tell','x_activities__applicant_invited'): c=have[a]; say(a,c['controlId'],c['type'],c['controlName'],c.get('fieldPermission'),c.get('enumDefault'),c.get('userPermission'),c.get('noticeItem'),c.get('row'))
if what=='build':
    if not J.get('wf'):
        r=_wf.create_process(s,'',NAME,relation_id=APP,relation_type=2,start_event_app_type=1,explain='When the start, the end, the place or the link of a planned meeting changes, the people it is assigned to get a notice, except the one who changed it. An applicant who was invited by email gets an email.')
        d=r.get('data',r) if isinstance(r,dict) else {'id':r}; keep(wf=d.get('id') or d.get('processId') or d if isinstance(d,dict) else d); say('made',J['wf'])
    f=mk(J['wf']); st=f.rows[0]['id']; T,TT,INV=J['told'],J['totell'],J['invited']
    if len(f.nodes)==1:
        S=lambda fid,label,ft,cid,vals=(),en=0,act='': cond(st,SN,0,act,fid,label,ft,cid,vals,en)
        f.set(st,dict(name=SN,appId=ACT,appType=1,triggerId='2',assignFieldIds=[F_START,F_END,F_ALL,F_PLACE,F_LINK,F_WHO],
            operateCondition=[[S(F_START,'Meeting Start',16,'7'),S(F_KIND,'Type creates a calendar event',36,'29',en=1),S(F_STAT,'Status',11,'9',[dict(value={'key':'e57ab284-3be1-44a3-b670-c07a92dabfb4','value':'Scheduled'})])]]))
        N1='What is new about it'; c=code(f,st,N1,dict(start=f'${st}-{F_START}$',end=f'${st}-{F_END}$',allday=f'${st}-{F_ALL}$',place=f'${st}-{F_PLACE}$',link=f'${st}-{F_LINK}$',people=f'${st}-{F_WHO}$',about=f'${st}-{F_SUM}$',doc=f'${st}-{F_DOC}$',told=f'${st}-{T}$',made=f'${st}-ctime$',now=f'${SYS}-nowTime$'),NEWS,
            dict(start='2026-12-28 14:30:00',end='2026-12-28 15:30:00',allday='0',place='Room 7',link='https://meet.example/x',people='["A"]',about='Visit',doc='Lead A',told='["28/12/2026 02:00 PM to 03:00 PM","Room 7","","[\\"A\\"]"]',made='2026-12-26 18:00',now='2026-12-26 20:40:10'))
        O=lambda k,v: cond(c,N1,14,'102',k,k,2,'1',[dict(value=v)],at=12)
        p=branch(f,c,'Is there something to remember?','Yes',[[O('note','1')]])
        a=f.add(p[0],ACTION,'What they know now',action='2',ws=ACT); f.set(a,{'appId':ACT,'appType':1,'selectNodeId':st,'actionId':'2','fields':[fld(T,2,f'${c}-told$',2),fld(TT,26,en=1,nodeId=st,nodeAppType=1,nodeAppId=ACT,nodeName=SN,nodeTypeId=0,fieldValueId=F_WHO,fieldValueType='26',fieldValueName='Assigned To',sourceType=0,sureNodeId=st)]})
        q=branch(f,a,'Was it moved or changed?','Yes',[[O('tell','1')]],'No, it is new or was handed over')
        b=f.add(q[0],ACTION,'Not the one who did it',action='2',ws=ACT); f.set(b,{'appId':ACT,'appType':1,'selectNodeId':st,'actionId':'2','fields':[fld(TT,26,en=1,nodeId=SYS,nodeAppType=100,nodeAppId='',nodeName='System',nodeTypeId=100,fieldValueId='triggeraid',fieldValueName='Initiator',sourceType=0,sureNodeId=SYS,addType=2)]})
        N2='The meeting now'; e=search(f,b,N2,ACT,ref(st,SN,0,'','rowid','Record ID'))
        g=branch(f,e,'Is somebody else in it?','Yes',[[cond(e,N2,7,'406',TT,'To Tell (Service)',26,'7',en=1),O('people','1')]])
        h=f.add(g[0],5,'A meeting has changed'); f.set(h,{'appType':1,'sendContent':f'${c}-words$','showTitle':True,'accounts':[{'type':6,'entityId':e,'entityName':N2,'roleId':TT,'roleTypeId':0,'roleName':'To Tell (Service)','avatar':'','count':0,'controlType':26,'flowNodeType':7,'actionId':'406','appType':1}]})
        bid=[r['id'] for r in f.rows if r['name']=='Is somebody else in it?'][0]
        m=branch(f,bid,'Was an applicant invited by email?','Yes',[[S(F_APPL,'Applicant',29,'31',en=1),cond(e,N2,7,'406',INV,'Applicant Invited (Service)',36,'29')]])
        N3='The applicant'; x=search(f,m[0],N3,APPL,ref(st,SN,0,'',F_APPL,'Applicant',2)); y=search(f,x,'The company',COMP,None)
        z=f.add(y,1001,'Who gets the answer',action='401'); f.set(z,{'appType':20,'selectNodeId':x,'actionId':'401','fields':[{'fieldId':A_REC,'fieldName':'Recruiter','type':26}]})
        W=code(f,z,'The words of the email',dict(what=f'${c}-what$',place=f'${c}-place$',link=f'${c}-link$',job=f'${x}-{A_JOB}$',company=f'${x}-{A_CO}$',anycompany=f'${y}-{C_NAME}$',companyemail=f'${y}-{C_MAIL}$',recruiter=f'${x}-{A_REC}$',person=f'${z}-email$',email=f'${x}-{A_MAIL}$'),MAIL,
            dict(what='time',place='Room 7',link='https://meet.example/x',job='Welder',company='ACME',anycompany='ACME',companyemail='<e-mail>',recruiter='["Hana"]',person='<e-mail>',email='<e-mail>'))
        k=branch(f,W,'Is there an email address?','Yes',[[cond(W,'The words of the email',14,'102','send','send',2,'1',[dict(value='1')],at=12)]])
        keep(start=st,news=c,meeting=e,applicant=x,company=y,words=W,path=k[0],notice=h); f._read()
    f.show(); ok,t=f.check(); say('valid',ok,'' if ok else t[:700])
if what=='look':
    import importlib
    f=mk(J['wf'])
    if not J.get('mail'):
        r=_fn.get_node_detail(s,'6b2ac35dfde3866cd8701c52','6b2ac377e4b29d3f7dbbdbfe',11); r=r.get('data',r); src={k:v for k,v in r.items() if k in ('appType','actionId','accounts','ccAccounts','bccAccounts','fields','emailContentType','content','title')}
        n=f.add(J['path'],11,'Email to the applicant',action='202',extra={'appType':r.get('appType')}); keep(mail=n)
        c=json.loads(json.dumps(src).replace('6b2ac35fbecccd95cfb83dd8',J['applicant']).replace('The applicant as it is now','The applicant').replace('6b2ac36dffa867db9197b455',J['words']).replace('#{6b2f7c8af628c04aa33853e0.html}',f"${J['words']}-content$")); f.set(n,c)
    t=open(f'{R}/fixes/work/crmr_mails_new.py',encoding='utf8').read()
    for k,x in (('@WORDS',J['words']),('@APPL',J['applicant']),('@COMP',J['company']),('@NEWS',J['news']),('@WF',J['wf']),('@MAIL',J['mail']),('@PATH',J['path'])): t=t.replace(k,x)
    p=f'{R}/mail/mails.py'
    if "'moved'" not in open(p,encoding='utf8').read(): shutil.copy(p,f'{R}/fixes/backup/mails.py.before-moved'); open(p,'w',encoding='utf8').write(t)
    import mails; m=mails.M['moved']; c=mails.code(m); nid=next((i for i,r in f.nodes.items() if r['name']==m['step'] and r['type']==CODE),None)
    if nid is None:
        nid=f.add(m['after'],CODE,m['step'],dict(actionId='102',code=c,inputDatas=[dict(name=n,value=x,type=None,nodeId='') for n,x in m['inputs'].items()]),action='102'); f.results(nid,{n:(x if '$' not in x else '') for n,x in m['inputs'].items()})
        def ch(d,nid=nid):
            for x in d['fields']:
                if x['fieldId']=='content': x['fieldValue']=f'${nid}-html$'; x['isRichText']=True
        f.set(J['mail'],ch); keep(look=nid)
    f._read(); f.show(); ok,t=f.check(); say('valid',ok,'' if ok else t[:700])
    w=_fn.get_node_detail(s,J['wf'],J['look'],14); w=w.get('data',w); say('no type:',[k for k,v in (w.get('formulaMap') or {}).items() if '-' in k and not (v or {}).get('type')])
if what=='publish':
    f=mk(J['wf']); ok,t=f.check()
    if not ok: raise SystemExit(t[:500])
    import coderefs; miss=coderefs.broken(J['wf'])[1]
    if miss: raise SystemExit(str(miss)[:400])
    r=_wf.publish(s,J['wf'],True); say('published',(r or {}).get('isPublish')); i=wf_info(J['wf']); say(i); change_log(kind='new workflow',id=J['wf'],name=i['name'],finding='LOST-14',lane='crmr',steps=[r['name'] for r in f.rows],what='The people in a meeting are told when it is moved or gets another place or link; an invited applicant gets an email',before='',after=i['version'],backup='')
if what=='show': mk(J['wf']).show()
