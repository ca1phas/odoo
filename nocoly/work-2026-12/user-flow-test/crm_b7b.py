from wms_codetest import *
import pickle
L=json.load(open('crmlib_b7.json')); f=resume('crm_b7.pkl','6ab0d5be886e6e7c8b368e14','CRM-B7'); f.lane='crm'; f._read()
AC=ws_id('Activities'); AT=ws_id('Activity Types')
T={c['controlName'].strip():c for c in Sheet('Activity Types','CRM-B7','crm').controls}; A={c['controlName'].strip():c for c in Sheet('Activities','CRM-B7','crm').controls}
st='6ab0d5be886e6e7c8b368e15'; ty,nx,cs,br=L['ty'],L['nx'],L['cs'],L['br']
SYS='5d39140d381d42d20db0c4da'
try:
    p=[r['id'] for r in f.rows if r['type']==PATH]
    trig=[o for o in T['Chaining Type']['options'] if o['value']=='Trigger Next Activity'][0]
    def c(node,name,ws,fid,fname,ftype,cid,val=None):
        return {'nodeId':node,'nodeName':name,'nodeType':6,'appType':1,'actionId':'20','filedId':fid,'filedValue':fname,'filedTypeId':ftype,'enumDefault':0,'conditionId':cid,'conditionValues':[{'value':{'key':val['key'],'value':val['value']}}] if val else []}
    chain=c(ty,'The type of this activity',AT,T['Chaining Type']['controlId'],'Chaining Type',11,'9',trig)
    nxt=c(nx,'The next activity type',AT,'rowid','Record ID',2,'7')
    who=c(nx,'The next activity type',AT,T['Default User']['controlId'],'Default User',26,'7')
    n3=[i for i in [f.add(br,PATH,'x')] if i] if len(p)<3 else []
    p=[r['id'] for r in f.rows if r['type']==PATH]; print(p)
    for i,(nm,cond) in enumerate([('Yes, for the person its type names',[[chain,nxt,who]]),('Yes, for the person who did this one',[[chain,nxt]]),('No',[])]):
        f.set(p[i],lambda d:d.update(name=nm,operateCondition=cond,conditions=cond))
    def flds(who):
        F=lambda k,**v:{'fieldId':A[k]['controlId'],'type':A[k]['type'],'enumDefault':A[k].get('enumDefault',0),**v}
        out=[F('Summary',fieldValue=f'${cs}-summary$'),F('Notes',fieldValue=f'${cs}-note$'),F('Due Date',fieldValue=f'${cs}-dueDate$'),
             F('Status',fieldValue=[o['key'] for o in A['Status']['options'] if o['value']=='Scheduled'][0]),F('Active',fieldValue='1'),
             F('Activity Types',nodeAppType=1,nodeAppId=AT,nodeId=nx,sureNodeId=nx,fieldValueId='rowid',nodeName='The next activity type',fieldValueName='Record ID',nodeTypeId=6,nodeActionId='20'),who]
        for k in ['About','Lead','Order','Invoice','Contact','Purchase Order','Task','Employee','Applicant']:
            out.append(F(k,nodeAppType=1,nodeAppId=AC,nodeId=st,sureNodeId=st,fieldValueId=A[k]['controlId'],nodeName='Trigger by button',fieldValueName=k,nodeTypeId=0))
        return out
    U=A['Assigned To']['controlId']
    w1={'fieldId':U,'type':26,'nodeAppType':1,'nodeAppId':AT,'nodeId':nx,'sureNodeId':nx,'fieldValueId':T['Default User']['controlId'],'nodeName':'The next activity type','fieldValueName':'Default User','nodeTypeId':6,'nodeActionId':'20'}
    w2={'fieldId':U,'type':26,'nodeAppType':100,'nodeId':SYS,'sureNodeId':SYS,'fieldValueId':'triggeraid','nodeName':'System','fieldValueName':'Trigger','nodeTypeId':100}
    for pid,nm,w in [(p[0],'Plan the next activity',w1),(p[1],'Plan the next activity for this person',w2)]:
        n=f.add(pid,ACTION,nm,action='1',ws=AC); f.set(n,{'appId':AC,'appType':1,'actionId':'1','fields':flds(w)})
    f.show(); print(f.check()); pickle.dump({'info':f.info,'before':f.before,'backup':f.backup,'added':f.added},open('crm_b7.pkl','wb'))
    for r in f.rows:
        if r['type'] in (PATH,): print(r['name'],[[ (x['filedValue'],x['conditionId'],len(x['conditionValues'])) for x in g] for g in f.det[r['id']].get('conditions') or []])
        if r['type']==ACTION and r['action']=='1': print(r['name'],[(x['fieldId'][-4:],x['fieldValue'] or x['fieldValueId'],x['nodeName']) for x in f.det[r['id']]['fields'] if x.get('fieldValue') or x.get('fieldValueId')])
except BaseException:
    f.drop(); raise
