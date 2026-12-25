import sys,uuid; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import fixlib as x, hap_cli.core.flow_node as _fn
EMP='6b202bb1a62994a5e39a4e6f'; TO='6b203231050e3b2a11d0deb0'; AL='6b203223a62994a5e39a4fee'
A='6b202bb2e65be97d24838e7a'; DD='6b202bb2e65be97d24838e84'
NAME='Time Off - An employee who leaves has no time off after the last day'
if len(sys.argv)<2:
    r=subprocess.run(['hap','--profile','nocoly','workflow','create','-n',NAME,'-a',APP,'--type','worksheet','-d','When an employee is archived with a departure date: time off after that day is cancelled, time off that goes on past it ends on it, and so do the allocations.','--json'],capture_output=True,text=True); print(r.stdout[-600:],r.stderr[-300:]); sys.exit()
W=sys.argv[1]; info=x.wf_info(W); print(info)
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced,f.info=W,'HR-B8','hr',set(),set(),info; x.lock(W,'HR-B8','hr')
f._read(); f.before=copy.deepcopy(f.det); f.show(); ST=[r['id'] for r in f.rows if r['type']==0][0]; SN='An employee is archived'
S=Sheet('Time Off'); L=Sheet('Allocations'); tc=lambda n:S.c(n); lc=lambda n:L.c(n)
def c(node,name,ntype,act,ct,cid,vals=()):
    return {'nodeId':node,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'filedId':ct['controlId'],'filedValue':ct['controlName'],'sourceType':ct.get('sourceControlType') or 0,'filedTypeId':ct['type'],'enumDefault':ct.get('enumDefault') or 0,'conditionId':cid,'conditionValues':list(vals)}
def opt(ct,*names):
    m={o['value']:o['key'] for o in ct['options'] if not o.get('isDeleted')}; return [{'value':{'key':m[n],'value':n}} for n in names]
try:
    E=Sheet('Employees')
    st=dict(appId=EMP,appType=1,triggerId='4',assignFieldIds=[A],name=SN,operateCondition=[[c(ST,SN,0,'',E.c('Active'),'30'),c(ST,SN,0,'',E.c('Departure Date'),'7')]])
    r=f.set(ST,st); print('start',r.get('triggerId'),r.get('assignFieldIds'),[(k['filedValue'],k['conditionId']) for g in r['operateCondition'] for k in g])
    src=_fn.get_node_detail(s,'6b202d0aa7d279fdd1bf5188','6b202f4da7d279fdd1bf8655',FORMULA); src=src.get('data',src)
    cfg={k:copy.deepcopy(src[k]) for k in('actionId','number','isException','startTime','endTime','outUnit') if k in src}; cfg['endTime'].update(fieldNodeId=ST,fieldNodeName=SN,fieldControlId=DD,fieldControlName='Departure Date')
    dn=f.add(ST,FORMULA,'The last day',None,action='104'); r=f.set(dn,cfg); print({k:r['endTime'][k] for k in('fieldNodeId','fieldControlId')},r['startTime']['fieldValue'],r['outUnit'])
    day=[{'nodeId':dn,'nodeName':'The last day','nodeType':9,'appType':11,'actionId':'104','controlId':'number_fx_id','controlName':'Result','sourceType':0}]
    me=[{'nodeId':ST,'nodeName':SN,'nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0}]
    def fld(ct,**k): return {'fieldId':ct['controlId'],'type':ct['type'],'enumDefault':ct.get('enumDefault') or 0,'fieldValue':'','isClear':False,**k}
    dep=dict(nodeAppType=1,nodeId=ST,nodeAppId=EMP,fieldValueId=DD,nodeName=SN,fieldValueName='Departure Date',nodeTypeId=0,sureNodeId=ST)
    def many(after,name,ws,sh,groups,fields):
        n=f.add(after,MANY,name,None,action='412',ws=ws)
        fl=[]
        for i,g in enumerate(groups):
            fl.append({'spliceType':1 if i==0 else 2,'conditions':[[c(n,name,13,'412',sh.c('Employee'),'33',me)]+[c(n,name,13,'412',sh.c(a),b,v) for a,b,v in g]]})
        r=f.set(n,dict(appId=ws,appType=1,actionId='412',execute=True,filters=fl,fields=fields,sorts=[{'controlId':'ctime','controlType':16,'isAsc':True}]))
        print(name,[[(k['filedValue'],k['conditionId'],len(k['conditionValues'])) for g in b['conditions'] for k in g] for b in r['filters']],[(z['fieldId'][-6:],z['fieldValue'],(z.get('fieldValueId') or '')[-6:]) for z in r['fields']]); return n
    Q=tc('Status'); AS=lc('Status'); can=opt(Q,'Cancelled')[0]['value']['key']; ref=opt(AS,'Refused')[0]['value']['key']
    n1=many(dn,'Time off after the last day: cancelled',TO,S,[[('Status','1',opt(Q,'To Approve','Second Approval','Approved')),('From Day','12',day)]],[fld(Q,fieldValue=can)])
    n2=many(n1,'Approved time off past the last day: ends on it',TO,S,[[('Status','1',opt(Q,'Second Approval','Approved')),('From Day','13',day),('To Day','12',day)]],[fld(tc('Request End Date'),**dep),fld(tc('Count again'),fieldValue='departure $'+ST+'-rowid$ $'+dn+'-number_fx_id$')])
    n3=many(n2,'Requested time off past the last day: ends on it',TO,S,[[('Status','1',opt(Q,'To Approve')),('From Day','13',day),('To Day','12',day)]],[fld(tc('Request End Date'),**dep)])
    live=('Status','1',opt(AS,'To Approve','Second Approval','Approved'))
    n4=many(n3,'Allocations that start later: refused',AL,L,[[live,('Start Day','12',day)]],[fld(AS,fieldValue=ref)])
    n5=many(n4,'Allocations end on the last day',AL,L,[[live,('Start Day','13',day),('Valid Until Day','12',day)],[live,('Start Day','13',day),('Valid Until Day','8',[])]],[fld(lc('End Date'),**dep)])
    f.show(); ok,t=f.check(); print(ok,t[:500])
except BaseException:
    import traceback; traceback.print_exc()
