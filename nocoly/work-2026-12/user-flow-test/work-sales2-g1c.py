from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref
F='SVC-G1'; O='6ab09897e43d174ab3752d7b'; L='6ab0c740e43d174ab37535b2'; R='6b20174da62994a5e39a4485'; OT=ws_id('Operation Types')
Q='6ab0c864e43d174ab37535fb'; ORD='6ab0c740e43d174ab37535b1'; MF='6b2e3062bb0a1fd6d9c6eb23'; ACT='6b20174da62994a5e39a44a6'; RST='6b20174da62994a5e39a4490'; WH='6afb1a217b4a28f4aa6748f4'
sub=open('work-sales2-g1.id').read()
def search(f,after,name,ws,conds,ign=()):
    q=f.add(after,SEARCH,name,action='406',ws=ws); c=[]
    for i,x in enumerate(conds):
        k=cond(q,7,*x[:5],'406',x[5] if len(x)>5 else 0)
        if i in ign: k['ignoreValueEmpty']=True; k['ignoreEmpty']=True
        c.append(k)
    f.set(q,{'appId':ws,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[c]}],'executeType':2}); return q
f=N.mk(sub,F); st=next(i for i,r in f.nodes.items() if r['type']==START); f.show(); d=f.d(st); print({k:d.get(k) for k in('appId','appType','triggerId')})
ln=search(f,st,'The order line',L,[('rowid','Record ID',2,'1',[ref(st,0,'rowid','Record ID')])])
od=search(f,ln,'Its order',O,[('rowid','Record ID',2,'1',[ref(ln,7,ORD,'Orders','406')])])
rp=search(f,od,'The repair it has',R,[(MF,'Order line it was made for (Service)',2,'1',[ref(ln,7,'rowid','Record ID','406')])])
c=f.add(rp,CODE,'What is to be done?',action='102')
f.set(c,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in (('quantity',f'${ln}-{Q}$'),('repair',f'${rp}-rowid$'),('status',f'${rp}-{RST}$'))],'code':"""// One repair order for an order line with a quantity. A cancelled one is opened again; without a quantity it is cancelled, unless it has ended.
var q = parseFloat(input.quantity) || 0, s = JSON.stringify(input.status || '');
var cancelled = /69c46c04|Cancelled/.test(s), ended = /325dddbf|Repaired/.test(s);
output = { todo: !input.repair ? (q > 0 ? 'make' : 'none') : q > 0 ? (cancelled ? 'again' : 'none') : (cancelled || ended ? 'none' : 'cancel') };"""}); f.results(c); f._read()
b=f.add(c,BRANCH,'What about its repair?',extra={'gatewayType':2}); ps=[r['id'] for r in f.rows if r['type']==PATH]
if len(ps)<4:
    for k in range(4-len(ps)):
        _fn.add_node(s,sub,PATH,b,name=''); 
    f._read(); ps=[r['id'] for r in f.rows if r['type']==PATH]
print('paths',ps)
T=lambda v:[[cond(c,14,'todo','todo',2,'1',[{'value':v}],'102')]]
for i,(n,cc) in enumerate((('Make it',T('make')),('Open it again',T('again')),('Cancel it',T('cancel')),('Leave it',[]))): f.set(ps[i],lambda d,n=n,cc=cc:d.update(name=n,operateCondition=cc,conditions=cc))
ot=search(f,ps[0],'The operation type for repairs',OT,[('6ac322a55e337edf2bf1bdec','Type of Operation',11,'9',[{'value':{'key':'c32d7a20-5157-5df4-b69f-b1434eb8f4ee','value':'Repair'}}]),('6ac322a55e337edf2bf1bdf5','Active',36,'29'),('6ac327605e337edf2bf1bff2','Warehouse',29,'33',[ref(od,7,WH,'Warehouse','406')],1)],ign=(2,))
def act(after,name,v):
    u=f.add(after,ACTION,name,action='2',ws=R); f.set(u,{'appId':R,'appType':1,'actionId':'2','selectNodeId':rp,'executeType':0,'fields':[{'fieldId':ACT,'type':2,'fieldValue':v}]}); return u
def rel(node,ac='406',app=''): return {'fieldValueType':'','fieldValueId':'','nodeId':node,'sureNodeId':node,'nodeAppType':1,'nodeTypeId':7,'nodeActionId':ac,'nodeAppId':app}
def fv(node,cid,typ): return {'fieldValueId':cid,'fieldValueType':typ,'nodeId':node,'sureNodeId':node,'nodeAppType':1,'nodeTypeId':7,'nodeActionId':'406'}
mk=f.add(ot,ACTION,'Make the repair order',action='1',ws=R)
now_={'fieldValueId':'nowTime','nodeId':'5d39140d381d42d20db0c4da','nodeTypeId':100,'nodeAppType':100}
f.set(mk,{'appId':R,'appType':1,'actionId':'1','fields':[
 {'fieldId':RST,'type':11,'fieldValue':'b5c1930b-86af-4adb-94f2-578361696632'},{'fieldId':'6b20174da62994a5e39a4491','type':29,'enumDefault':1,**fv(od,'6ab0a141805aef703286cf80',29)},
 {'fieldId':'6b20174da62994a5e39a4495','type':6,'fieldValue':'1'},{'fieldId':'6b20174da62994a5e39a4499','type':16,'enumDefault':1,**now_},{'fieldId':'6b20174da62994a5e39a449a','type':26,'enumDefault':0,**fv(od,'6ab0bff27d58b0f449316ae1',26)},
 {'fieldId':'6b20174da62994a5e39a449b','type':11,'fieldValue':'20cb3a6b-6799-48d6-8e4a-52060d8dde1e'},{'fieldId':'6b20174da62994a5e39a449e','type':29,'enumDefault':1,**rel(ot,app=OT)},{'fieldId':'6b20174da62994a5e39a44a0','type':29,'enumDefault':1,**fv(ot,'6ac327605e337edf2bf1bfee',29)},
 {'fieldId':'6b2aee1860452c88e555c09b','type':29,'enumDefault':1,**rel(od,app=O)},{'fieldId':MF,'type':2,'fieldValue':f'${ln}-rowid$'},{'fieldId':'ownerid','type':26,'enumDefault':0,**fv(od,'6ab0bff27d58b0f449316ae1',26)}]})
a1=act(ps[1],'Set to Draft','Set to Draft'); dl=f.add(a1,DELAY,'Until it is a draft',action='301')
f.set(dl,lambda d:d.update(actionId='301',secondFieldValue={**(d.get('secondFieldValue') or {}),'fieldValue':'20'})); act(dl,'Confirm it again','Confirm Repair')
act(ps[2],'Cancel it with its own button','Cancel Repair')
f.show()
for n in(ot,mk):
    d=f.d(n); print('##',d['name'],[[(k['filedId'][-4:],k['conditionId'],k.get('ignoreValueEmpty'),[str(v.get('controlId') or v.get('value'))[-40:] for v in k['conditionValues']]) for k in a] for a in ((d.get('filters') or [{}])[0].get('conditions') or [])],[(x.get('alias'),x['fieldValue'][-12:] if x['fieldValue'] else '',x.get('nodeName'),(x.get('fieldValueId') or '')[-4:]) for x in d.get('fields') or [] if x.get('fieldValue') or x.get('nodeId')])
ok,t=f.check(); print(ok,t[-600:])
x=next(json.loads(json.dumps(c)) for c in (lambda d:(d.get('data',d))['controls'])(_fn.get_node_detail(s,'6b2b411df628c04aa336eb31','6b2b415ebecccd95cf0b563e',14)) if c['controlId']=='list'); print('list result',x['type'])
