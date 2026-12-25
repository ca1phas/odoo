from fixlib import *
from fixlib import _fn
F=json.load(open('r1_g4.json')); MR=ws_id('Maintenance Requests'); AC=ws_id('Activities'); AT=ws_id('Activity Types'); TYPE='d577f2e0-85f7-47ed-a4e6-3297b0945a05'
N="Maintenance - The technician's to-do follows the planned job"
if 'wid' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d',"A request with a scheduled date gives its technician, or without one who made it, an activity for that day. It moves with the date and the technician, is done with the request, and is cancelled when the request is cancelled or has no date any more."],capture_output=True,text=True); print(r.stdout[:300],r.stderr[:300])
    d=json.loads(r.stdout); d=d.get('data',d); F['wid']=d.get('id') if isinstance(d,dict) else d; json.dump(F,open('r1_g4.json','w'))
wid=F['wid']; f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SVC-G4','service',set(),set(); f.info=dict(name=N); f._read()
Q={c['controlName']:c for c in Sheet('Maintenance Requests').controls}; A={c['controlName'].strip():c for c in Sheet('Activities').controls}
st=next(i for i,r in f.nodes.items() if r['type']==0)
if len(f.nodes)==1:
    S0='A request is made, planned, given to somebody or closed'
    _fn.save_node(s,wid,st,0,{'appId':MR,'appType':1,'triggerId':'2','assignFieldIds':[Q[x]['controlId'] for x in('Scheduled Date','Technicians','State')],'operateCondition':[],'returns':[]},name=S0); f._read()
    src={}
    def cond(n,name,ntype,act,fid,label,ftype,cid,vals=(),en=0): return {'nodeId':n,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'filedTypeId':ftype,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
    def ref(n,name,ntype,act,cid,label,ws): return {'nodeId':n,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'controlId':cid,'controlName':label,'sureNodeId':n}
    def find(after,name,ws,conds):
        n=f.add(after,SEARCH,name,action='406',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[conds(n)]}],'executeType':2}); return n
    p=f.add(st,DELAY,'What the form fills in comes first',action='301')
    f.set(p,lambda d:d['secondFieldValue'].update(fieldValue='15'))
    R='The request now'; r=find(p,R,MR,lambda n:[cond(n,R,7,'406','rowid','Record ID',2,'1',[ref(st,S0,0,'','rowid','Record ID',MR)])])
    T='The activity type'; t=find(r,T,AT,lambda n:[cond(n,T,7,'406','rowid','Record ID',2,'1',[{'value':TYPE}])])
    O='Its open to-do'; Sx=[o for o in A['Status']['options']]; key={o['value']:o for o in Sx}
    o=find(t,O,AC,lambda n:[cond(n,O,7,'406',A['Maintenance Request']['controlId'],'Maintenance Request',29,'33',[ref(st,S0,0,'','rowid','Record ID',MR)],1),
        cond(n,O,7,'406',A['Activity Types']['controlId'],'Activity Types',29,'33',[ref(t,T,7,'406','rowid','Record ID',AT)],1),
        cond(n,O,7,'406',A['Status']['controlId'],'Status',11,'1',[{'value':{'key':key['Scheduled']['key'],'value':'Scheduled'}}])])
    rs={x['value']:x['key'] for x in Q['State']['options']}
    opt=lambda *v:[{'value':{'key':rs[x],'value':x}} for x in v]
    def fork(after,name,paths):
        had=set(f.nodes); b=f.add(after,BRANCH,name,extra={'gatewayType':2}); ps=[x['id'] for x in f.rows if x['type']==PATH and x['id'] not in had]
        for _ in range(len(paths)-len(ps)):
            r1=_fn.add_node(s,wid,PATH,b,name='')
            f._read(); ps=[x['id'] for x in f.rows if x['type']==PATH and x['id'] not in had]
        assert len(ps)==len(paths),(ps,paths)
        for i,(nm,c) in zip(ps,paths): f.set(i,lambda d:d.update(name=nm,operateCondition=c,conditions=c))
        return ps
    date=lambda c:cond(r,R,7,'406',Q['Scheduled Date']['controlId'],'Scheduled Date',16,c)
    state=lambda c,*v:cond(r,R,7,'406',Q['State']['controlId'],'State',11,c,opt(*v))
    tech=lambda c:cond(r,R,7,'406',Q['Technicians']['controlId'],'Technicians',26,c)
    has=lambda c:cond(o,O,7,'406','rowid','Record ID',2,c)
    F['ids']=dict(r=r,t=t,o=o,st=st); json.dump(F,open('r1_g4.json','w'))
    a=fork(o,'What about the job?',[('It is planned',[[date('7'),state('2','Done','Cancelled')]]),('It is done and has a to-do',[[state('1','Done'),has('7')]]),('It is cancelled or not planned, and has a to-do',[[has('7')]]),('Nothing to do',[])])
    F['paths']=a; json.dump(F,open('r1_g4.json','w'))
    fld=lambda n,**k:{'fieldId':A[n]['controlId'],'type':A[n]['type'],'enumDefault':A[n].get('enumDefault',0),**k}
    fr=lambda n,node,name,label,cid,ws,typ,act='406',nt=7:fld(n,nodeAppType=1,nodeAppId=ws,nodeId=node,sureNodeId=node,fieldValueId=cid,nodeName=name,fieldValueName=label,nodeTypeId=nt,nodeActionId=act,fieldValueType=str(typ))
    due=fr('Due Date',r,R,'Scheduled Date',Q['Scheduled Date']['controlId'],MR,16)
    who=lambda n:fr('Assigned To',r,R,n,Q[n]['controlId'],MR,26)
    def upd(after,name,fs): n=f.add(after,ACTION,name,action='2',ws=AC); f.set(n,{'appId':AC,'appType':1,'actionId':'2','selectNodeId':o,'executeType':0,'fields':fs})
    def new(after,name,w): n=f.add(after,ACTION,name,action='1',ws=AC); f.set(n,{'appId':AC,'appType':1,'actionId':'1','executeType':0,'fields':[fr('Activity Types',t,T,'Record ID','rowid',AT,2),fr('Maintenance Request',st,S0,'Record ID','rowid',MR,2,act='',nt=0),fld('About',fieldValue=F['key']),fld('Summary',fieldValue='Maintenance Request'),due,who(w),fld('Status',fieldValue=key['Scheduled']['key']),fld('Active',fieldValue='1')]})
    b=fork(a[0],'Has it a to-do already?',[('Yes',[[has('7')]]),('No',[])])
    c=fork(b[0],'Who does it?',[('The technician',[[tech('7')]]),('Nobody yet',[])]); upd(c[0],"Move it to the day and the technician",[due,who('Technicians')]); upd(c[1],'Move it to the day and who made the request',[due,who('Created by User')])
    d=fork(b[1],'Whose is it?',[('The technician',[[tech('7')]]),('Nobody yet',[])]); new(d[0],'A to-do for the technician','Technicians'); new(d[1],'A to-do for who made the request','Created by User')
    now_={'nodeAppType':100,'nodeTypeId':100,'sureNodeId':'5d39140d381d42d20db0c4da','nodeId':'5d39140d381d42d20db0c4da','fieldValueId':'nowTime','fieldValueName':'Current time','nodeName':'System'}
    upd(a[1],'The to-do is done',[fld('Status',fieldValue=key['Done']['key']),fld('Done Date',**now_)]); upd(a[2],'The to-do is cancelled',[fld('Status',fieldValue=key['Cancelled']['key'])])
f.show()
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',wid,'-a',APP],capture_output=True,text=True); print(r.stdout[-600:],r.stderr[-300:])
