import sys; sys.path.insert(0,'.')
from fixlib import _fn,_wf
import g7_lib as G
from g7_lib import *
W='6b2e17b9e4b29d3f7ddcb4f2'; J=Sheet('Journal Items'); I=Sheet('Invoices'); R=Sheet('Reconciliations'); JI,INV,REC=J.id,I.id,R.id
j=lambda n:J.c(n); T=rows(W)[0]['id']; st='work-pos/b15/state.json'; X=json.load(open(st)) if os.path.exists(st) else {}
def keep(k,f):
    if k not in X: X[k]=f(); json.dump(X,open(st,'w'))
    return X[k]
def one(w,after,name,k,sel,ctrl,ws): return keep(k,lambda:add(w,after,6,name,{'appId':ws,'appType':1,'actionId':'20','selectNodeId':sel,'executeType':2,'relation':True,'fields':[{'fieldId':ctrl,'notEmptyActionField':True}]},action='20',ws=ws))
def C(n,nt,act,ctrl,cid,vals,name=''): return cond(n,nt,act,ctrl,cid,vals,name)
def code(w,n,name,f,inp):
    c=open(f).read(); save(w,n,14,name,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in inp],'code':c}); r=_fn.test_code(s,w,n,c,[{'name':a,'value':'','type':2} for a,b in inp],action_id='102'); print(name,r.get('msg'),[x['controlId'] for x in det(w,n,14).get('controls') or []])
# ---- the main flow
g=keep('chosen',lambda:add(W,T,13,'The items chosen',{'appId':JI,'appType':1,'selectNodeId':T,'actionId':'401','fields':[{'fieldId':j('Reconcile With')['controlId'],'notEmptyActionField':True}],'numberFieldValue':{},'execute':True},action='401',ws=JI))
each=keep('each',lambda:add(W,g,16,'Match it with each of them',{'appId':JI,'appType':1,'selectNodeId':g,'executeType':2,'subProcessId':'','subProcessName':'Invoicing Sub - Match two journal items','nextExecute':True},ws=JI,app_type=1))
U=det(W,each,16).get('subProcessId'); print('SUB',U, rows(U) and rows(U)[0]['id'])
X['U']=U; json.dump(X,open(st,'w')); S=rows(U)[0]['id']
def P(o,name): return lambda n,cn=None: '$%s-%s$'%(o,n)
# ---- the pair
a=keep('a',lambda:add(U,S,7,'The item it is reconciled with',action='406',ws=JI))
save(U,a,7,'The item it is reconciled with',{'appId':JI,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[C(a,7,'406',j('Reconcile With'),'33',[ref(S,'Subprocess','rowid','Record ID',0,1,'400')],'The item it is reconciled with'),C(a,7,'406',j('Status'),'9',[{'value':{'key':'c4c89d23-a8ca-58fa-8b1c-29ba0a6c6a15','value':'Posted'}}],'The item it is reconciled with')]]}],'sorts':[{'controlId':'utime','controlType':16,'isAsc':False}]})
je=j('Journal Entry')['controlId']
ea=one(U,a,'Its journal entry','ea',a,je,JI); ec=one(U,ea,'The journal entry of the item chosen','ec',S,je,JI)
p=keep('p',lambda:add(U,ec,14,'What is matched',action='102'))
f=lambda n:j(n)['controlId']; d=lambda n:I.c(n)['controlId']; it=[('id','rowid'),('stat',f('Status')),('acc',f('Account key')),('res',f('Residual Amount')),('date',f('Date')),('match',f('Matching #')),('cur',f('Currency code'))]; en=[('entry','rowid'),('num',d('Number')),('type',d('Type')),('pay',d('Payment number')),('journal',d('Journal Type'))]
code(U,p,'What is matched','work-pos/b15/plan.js',[('i'+k,f'${a}-{v}$') for k,v in it]+[('i'+k,f'${ea}-{v}$') for k,v in en]+[('c'+k,f'${S}-{v}$') for k,v in it]+[('c'+k,f'${ec}-{v}$') for k,v in en])
def branch(w,after,k,name): 
    def mk():
        n=add(w,after,1,name,extra={'gatewayType':2}); rs=rows(w); q=[r['id'] for r in rs]; ix=q.index(n); return [n]+[r['id'] for r in rs[ix+1:] if r['type']==2][:2]
    return keep(k,mk)
def cc(node,name,ctrl,val): return {'nodeId':node,'nodeName':name,'nodeType':14,'appType':12,'actionId':'102','filedId':ctrl,'filedValue':ctrl,'filedTypeId':2,'conditionId':'1','conditionValues':[{'value':val}]}
b=branch(U,p,'b1','Can the two be matched?'); path(U,b[1],'Yes',[[cc(p,'What is matched','ok','1')]]); path(U,b[2],'No',[])
for r in rows(U): print('  '*r['depth'],r['name'],r['id'],r['type'],r.get('action'))
# ---- the match itself: the fields of "Record the matches" of Invoicing Sub - Match a document
yes=b[1]; PA=f'{U}_{p}'
def fromcode(fid,t,key,node=p,name='What is matched',**k): return {'fieldId':fid,'type':t,'nodeAppType':12,'nodeAppId':f'{U}_{node}','nodeId':node,'sureNodeId':node,'nodeName':name,'nodeTypeId':14,'nodeActionId':'102','fieldValueId':key,'fieldValueName':key,'fieldValue':'',**k}
r=lambda n:R.c(n); x=lambda n:next(c for c in R.controls if c['controlId']==n)
def text(fid,key): return {'fieldId':fid,'type':2,'enumDefault':2,'fieldValue':f'${p}-{key}$'}
Q='6b15fac77b41a95eb720a'
def fromitem(fid,ctrl): return {'fieldId':fid,'type':29,'enumDefault':1,'nodeAppType':1,'nodeAppId':JI,'nodeId':a,'sureNodeId':a,'nodeName':'The item it is reconciled with','nodeTypeId':7,'nodeActionId':'406','fieldValueId':j(ctrl)['controlId'],'fieldValueName':ctrl,'fieldValue':''}
flds=[text('6b15fabc6833155b66a41c8b','name'),fromcode(Q+'ad2',29,'debit',enumDefault=1),fromcode(Q+'ad4',29,'credit',enumDefault=1),fromcode(Q+'ad6',6,'amount'),fromcode(Q+'ad7',15,'date'),fromcode(Q+'ad8',29,'entries',enumDefault=2),fromitem(Q+'ada','Account'),fromitem(Q+'adc','Partner'),
 text(Q+'ade','debit'),text(Q+'adf','credit'),text(Q+'ae0','dentry'),text(Q+'ae1','centry'),text(Q+'ae2','dorigin'),text(Q+'ae3','corigin'),fromcode('6b160ddf7b41a95eb720ac64',15,'ddate'),fromcode('6b160ddf7b41a95eb720ac65',15,'cdate'),{'fieldId':'6b160ddf7b41a95eb720ac66','type':2,'enumDefault':2,'fieldValue':'P'}]
m=keep('m',lambda:add(U,yes,6,'Record the match',action='1',ws=REC)); save(U,m,6,'Record the match',{'appId':REC,'appType':1,'actionId':'1','fields':flds})
mk=keep('mk',lambda:add(U,m,7,'The match just made',action='406',ws=REC)); save(U,mk,7,'The match just made',{'appId':REC,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[C(mk,7,'406','rowid','9',[ref(m,'Record the match','rowid','Record ID',6,1,'1')],'The match just made')]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}]})
def one14(k,node=p,nm='What is matched'): return ref(node,nm,k,k,14,12,'102')
gi=keep('gi',lambda:add(U,mk,13,'The items of the groups they were in',action='400',ws=JI)); MN=j('Matching #')
save(U,gi,13,'The items of the groups they were in',{'appId':JI,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[C(gi,13,'400',MN,'1',[one14('n1')])],[C(gi,13,'400',MN,'1',[one14('n2')])]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'numberFieldValue':{'fieldValue':'100'}})
q=keep('q',lambda:add(U,gi,14,'The number of the group',action='102'))
code(U,q,'The number of the group','work-pos/b15/number.js',[('n1',f'${p}-n1$'),('n2',f'${p}-n2$'),('made',f"${mk}-{r('Number')['controlId']}$"),('gid',f'${gi}-rowid$'),('gres',f"${gi}-{f('Residual Amount')}$"),('iid',f'${a}-rowid$'),('cid',f'${S}-rowid$'),('ires',f"${a}-{f('Residual Amount')}$"),('cres',f"${S}-{f('Residual Amount')}$"),('amount',f'${p}-amount$')])
def mass(k,after,ws,name,ctrl,conds):
    n=keep(k,lambda:add(U,after,13,name,action='412',ws=ws))
    save(U,n,13,name,{'appId':ws,'appType':1,'actionId':'412','executeType':2,'filters':[{'spliceType':1,'conditions':[[C(n,13,'412',c,'9' if c=='rowid' else '1',[v],name)] for c,v in conds]}],'fields':[{'fieldId':ctrl['controlId'],'type':2,'enumDefault':2,'fieldValue':f'${q}-number$'}]}); return n
RM=R.c('6b160ddf7b41a95eb720ac66'); NQ=lambda k:one14(k,q,'The number of the group')
m1=mass('m1',q,JI,'The items take the number',MN,[('rowid',ref(a,'The item it is reconciled with','rowid','Record ID',7,1,'406')),('rowid',ref(S,'Subprocess','rowid','Record ID',0,1,'400')),(MN,NQ('n1')),(MN,NQ('n2'))])
m2=mass('m2',m1,REC,'The matches take the number',RM,[('rowid',ref(m,'Record the match','rowid','Record ID',6,1,'1')),(RM,NQ('n1')),(RM,NQ('n2'))])
b2=branch(U,m2,'b2','Is the item chosen of an invoice or bill?'); path(U,b2[1],'Yes',[[cc(p,'What is matched','invoice','1')]]); path(U,b2[2],'No',[])
fo=keep('fo',lambda:add(U,b2[1],16,'The invoice or bill notes what is paid',ws=INV,app_type=1))
save(U,fo,16,'The invoice or bill notes what is paid',{'appId':INV,'appType':1,'selectNodeId':ec,'executeType':2,'subProcessId':'6b16255b9f49f7a967bc502a','subProcessName':'Invoicing Sub - Match a document','nextExecute':True,'fields':[{'fieldId':'cd594dd6780f45e2b10f7585','desc':'with','type':2,'fieldValue':f'${ea}-rowid$'},{'fieldId':'df541f0bfe104ca39e16ecad','desc':'mode','type':2,'fieldValue':'follow'}]})
# ---- the end of the main flow
nt=keep('nt',lambda:add(W,each,16,'The open documents of the customer or vendor take note',ws=JI,app_type=1)); save(W,nt,16,'The open documents of the customer or vendor take note',{'appId':JI,'appType':1,'selectNodeId':T,'executeType':2,'subProcessId':'6b2e058ef628c04aa3eb404d','nextExecute':True})
cl=keep('cl',lambda:add(W,nt,6,'The window is empty next time',action='2',ws=JI)); save(W,cl,6,'The window is empty next time',{'appId':JI,'appType':1,'actionId':'2','selectNodeId':T,'fields':[{'fieldId':j('Reconcile With')['controlId'],'type':29,'isClear':True}]})
for w in(W,U):
    print('==',w)
    for z in rows(w): print('  '*z['depth'],z['name'],z['id'],z['type'],z.get('action'))
