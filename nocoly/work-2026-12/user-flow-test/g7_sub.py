from g7_lib import *
from fixlib import _fn,_wf
P=next(r['id'] for r in rows(W) if r['name']=='Each goes with what it has'); d=det(W,P,16); U=d['subProcessId']; print('SUB',U)
st=rows(U)[0]; S=st['id']; print(json.dumps({k:v for k,v in det(U,S,0).items() if k!='controls'})[:300],[c['controlId'] for c in det(U,S,0).get('controls') or []])
_wf.update_process(s,U,name='CRM Sub - Merge an opportunity into another') if 'name' in _wf.update_process.__code__.co_varnames else print(_wf.update_process.__code__.co_varnames)
SA=ref(S,'Subprocess','id','id',0,12,'404'); SK=ref(S,'Subprocess','keep','keep',0,12,'404')
def getrec(after,name,v):
    n=add(U,after,7,name,action='406',ws=L); save(U,n,7,name,{'appId':L,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,7,'406','rowid','1',[v],name)]]}]}); return n
a=getrec(S,'The opportunity that goes',SA); b=getrec(a,'The opportunity that stays',SK)
g=add(U,b,1,'Are both there?',extra={'gatewayType':2}); ps=[r['id'] for r in rows(U) if r['type']==2]
SC=F[fid('Status')]
def c2(n,ctrl,cid,vals=(),nm=''): 
    x=cond(n,7,'406',ctrl,cid,list(vals),nm); return x
path(U,ps[0],'Yes',[[c2(b,'rowid','7',(),'The opportunity that stays'),c2(a,SC,'10',[{'value':{'key':'e8be62e3-ef5c-451f-9666-53c333e9a413','value':'Merged'}}],'The opportunity that goes')]])
path(U,ps[1],'No',[])
def rowref(n,name,ctrl='rowid',cn='Record ID'): return dict(nodeAppType=1,nodeAppId=L,nodeId=n,sureNodeId=n,nodeName=name,nodeTypeId=7,nodeActionId='406',fieldValueId=ctrl,fieldValueName=cn,fieldValue='')
def mass(after,ws,name,conds,fields):
    n=add(U,after,13,name,action='412',ws=ws); cc=[]
    for ctrl,cid,vals in conds: cc.append(cond(n,13,'412',ctrl,cid,vals,name))
    save(U,n,13,name,{'appId':ws,'appType':1,'actionId':'412','filters':[{'spliceType':1,'conditions':[cc]}],'fields':fields,'executeType':2}); return n
prev=ps[0]; VA=ref(a,'The opportunity that goes','rowid','Record ID',7,1,'406'); VB=ref(b,'The opportunity that stays','rowid','Record ID',7,1,'406')
for wsn,fld in (('Activities','Lead'),('Orders','Opportunity'),('Activity Plan Launches','Lead')):
    sh=Sheet(wsn); fc=sh.c(fld)
    prev=mass(prev,sh.id,f'{wsn} go to the one that stays',[(fc,'33',[VA])],[{'fieldId':fc['controlId'],'type':29,'enumDefault':1,**rowref(b,'The opportunity that stays')}])
# tags
TG=F[fid('Tags')]; TWS=TG['dataSource']
def tags(after,name,n): return add(U,after,13,name,{'appId':TWS,'appType':1,'selectNodeId':n,'actionId':'401','fields':[{'fieldId':TG['controlId'],'notEmptyActionField':True}],'numberFieldValue':{},'execute':True},action='401',ws=TWS)
t1=tags(prev,'Its tags',a); t2=tags(t1,'The tags of the one that stays',b)
json.dump(dict(U=U,S=S,a=a,b=b,g=g,ps=ps,t1=t1,t2=t2),open('g7_sub.json','w'))
for r in rows(U): print('  '*r['depth'],r['name'],r['id'],r['type'],r.get('action'))
uc=open('g7_union.js').read()
inp=[{'name':'mine','value':f'${t2}-rowid$'},{'name':'theirs','value':f'${t1}-rowid$'}]
q=add(U,t2,14,'The tags of both',{'actionId':'102','maxRetries':1,'inputDatas':inp,'code':uc},action='102')
print(_fn.test_code(s,U,q,uc,[{'name':'mine','value':'','type':2},{'name':'theirs','value':'','type':2}],action_id='102').get('msg'))
UA=f'{U}_{q}'
tk=add(U,q,6,'It takes the tags of both',{'appId':L,'appType':1,'actionId':'2','selectNodeId':b,'executeType':0,'fields':[{'fieldId':TG['controlId'],'type':29,'enumDefault':2,'nodeAppType':12,'nodeAppId':UA,'nodeId':q,'sureNodeId':q,'nodeName':'The tags of both','nodeTypeId':14,'nodeActionId':'102','fieldValueId':'ids','fieldValueName':'ids','fieldValue':''}]},action='2',ws=L)
prev=tk
EMPTY={29:'32',26:'8',15:'8'}
for f in ('Contact','Salesperson','Sales Team','Campaign','Medium','Source','Expected Closing'):
    c0=F[fid(f)]
    prev=mass(prev,L,f'It takes the {f} when it has none',[('rowid','1',[VB]),(c0,EMPTY[c0['type']],[])],[{'fieldId':c0['controlId'],'type':c0['type'],'enumDefault':c0.get('enumDefault',0),**rowref(a,'The opportunity that goes',c0['controlId'],c0['controlName']),'fieldValueType':c0['type']}])
MI=F[fid('Merged Into')]; AC=F[fid('Active')]
z=add(U,prev,6,'It is merged and put away',{'appId':L,'appType':1,'actionId':'2','selectNodeId':a,'executeType':0,'fields':[{'fieldId':SC['controlId'],'type':9,'fieldValue':'e8be62e3-ef5c-451f-9666-53c333e9a413'},{'fieldId':AC['controlId'],'type':36,'fieldValue':'0'},{'fieldId':MI['controlId'],'type':29,'enumDefault':1,**rowref(b,'The opportunity that stays')}]},action='2',ws=L)
json.dump(dict(U=U,S=S,a=a,b=b,g=g,ps=ps,t1=t1,t2=t2,q=q,tk=tk,z=z),open('g7_sub.json','w'))
for r in rows(U):
    print('  '*r['depth'],r['name'],r['id'],r['type'],r.get('action'))
    if r['type'] in (6,13,7,2):
        d=det(U,r['id'],r['type']); print('       ',[[(x['filedValue'],x['conditionId'],[v.get('controlName') or v.get('value') for v in x['conditionValues']]) for x in g] for q_ in d.get('filters') or [] for g in q_['conditions']], [[(x['filedValue'],x['conditionId']) for x in g] for g in d.get('conditions') or []],[(x['fieldId'][-4:],x['type'],x.get('nodeName'),x.get('fieldValueName'),x.get('fieldValue')) for x in d.get('fields') or []])
print(subprocess.run(['hap','--profile','nocoly','workflow','validate',U,'-a',APP],capture_output=True,text=True).stdout[-700:])
