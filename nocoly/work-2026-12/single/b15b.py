import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _fn
W='6ab10707886e6e7c8b386eb3'; OL=ws_id('Order Lines'); LS=Sheet('Order Lines','PRJ-B15','sales')
f=Flow(W,'PRJ-B15','sales')
tpl=f.d('Product lines with no product'); note=f.d('A combo is not complete')
KEYS=dict(task='51ed32db-923c-5448-8e28-2200b40aa75b',both='6d893951-da0f-5376-a8f6-84d7ad4c0d38',project='41830c9d-aa30-52d9-9130-85e9464ca096',service='e13e412c-f190-4786-9905-1288ea9b4a5e')
base=tpl['filters'][0]['conditions'][0]
def cnd(nid,name,fid,typ,cid,vals=()):
    c=copy.deepcopy(base[2]); F=LS.c(fid)
    c.update(nodeId=nid,nodeName=name,filedId=F['controlId'],filedValue=F['controlName'],filedTypeId=typ,sourceType=F.get('sourceControlType') or 0,advancedSetting=None,enumDefault=0,conditionId=cid,
      conditionValues=[{'nodeId':'','nodeName':'','nodeType':None,'appType':None,'actionId':'','controlId':'','controlName':'','sourceType':None,'value':v,'type':None} for v in vals]); return c
def count(after,name,extra):
    nid=f.add(after,FORMULA,name,action='107',ws=OL)
    o=copy.deepcopy(base[0]); o.update(nodeId=nid,nodeName=name)
    def ch(d):
        d.update(appId=OL,appType=1,actionId='107',execute=True,nullZero=True,filters=[{'spliceType':1,'conditions':[[o]+[cnd(nid,name,*x) for x in extra]]}])
    f.set(nid,ch); return nid
kv=lambda k,v:{'key':KEYS[k],'value':v}
C='6b2b40483c113f1770606fd9'; T='6ab39f1ee54d2a34faaab141'; Q='6ab0c864e43d174ab37535fb'; G='6b2b40e03c113f177060736c'; P='6b2deb8360452c88e55a231e'
try:
    a=count('6b2ada4de4b29d3f7dc967cf','Services that need a project',[(C,11,'1',[kv('task','Task')]),(T,11,'1',[kv('service','Service')]),(Q,6,'12',['0']),(P,2,'8'),(G,29,'32')])
    b=count(a,'Services that make a project',[(C,11,'1',[kv('both','Project & Task'),kv('project','Project')]),(T,11,'1',[kv('service','Service')]),(Q,6,'10',['0'])])
    had=set(f.nodes); br=f.add(b,BRANCH,'Has every service a project?',extra={'gatewayType':2,'moveType':1})
    f.show()
    print('ids',a,b,br); open('/tmp/claude-0/s/904649822862/scratchpad/b15.json','w').write(json.dumps([a,b,br]))
    items=[i for i in f.nodes if i not in had and f.nodes[i]['type']==PATH]; print('items',[(i,f.nodes[i]['name']) for i in items])
    print(json.dumps(f.d(a)['filters'],ensure_ascii=False)[:200])
    y=f.d('6ab1071d886e6e7c8b3870af'); yc=y.get('conditions') or y.get('operateCondition'); print('PAT',json.dumps(yc,ensure_ascii=False)[:900])
    m=copy.deepcopy(yc[0][0]); assert m['filedId']=='number_fx_id',m['filedId']
    def num(nid,name,cid,v):
        c=copy.deepcopy(m); c.update(nodeId=nid,nodeName=name,conditionId=cid); c['conditionValues']=[{'nodeId':'','nodeName':'','nodeType':None,'appType':None,'actionId':'','controlId':'','controlName':'','sourceType':None,'value':v,'type':None}]; return c
    pr=copy.deepcopy(f.d('6b2ba6bcfde3866cd83a8277')['conditions'][0][0]); OR=Sheet('Orders','PRJ-B15','sales').c('6b2b0dc13c113f17705fb42d')
    pr.update(filedId=OR['controlId'],filedValue=OR['controlName'],filedTypeId=29,sourceType=OR.get('sourceControlType') or 0,advancedSetting=None,enumDefault=1,conditionId='7',conditionValues=[])
    f.set(items[0],{'name':'Go on','operateCondition':[[num(a,'Services that need a project','9','0')],[num(b,'Services that make a project','12','0')],[pr]]})
    f.set(items[1],{'name':'No project'})
    n=f.add(items[1],CC,'A service has no project')
    g={k:copy.deepcopy(v) for k,v in note.items() if k in ('accounts','showTitle','sendContent')}
    g['sendContent']='A service on this order needs a project to put its task in. Choose a Project on the order, or on the product, save, and confirm again.'
    for x in g['accounts']: x['roleTypeId']=0
    f.set(n,g); print(json.dumps(f.d(items[0]).get('conditions') or f.d(items[0]).get('operateCondition'),ensure_ascii=False)[:300]); f.diff()
    if '--go' in sys.argv: print(f.publish(['Services that need a project','Services that make a project','Has every service a project?','Go on','No project','A service has no project'],'Confirm refuses an order with a service that needs a project and has none'))
    else: print('drop',f.drop())
except BaseException as e:
    print('ERR',repr(e)); f.drop()
