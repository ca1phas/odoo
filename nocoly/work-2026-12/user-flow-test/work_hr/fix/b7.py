import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import hap_cli.core.flow_node as _fn
EX='6b20b4bb050e3b2a11d0f8e8'; PC='6aaa60e17d58b0f44930f052'; CO='6ad980d7021d1ae0606cc6d8'; ACC='6b20b4bb6833155b66a66410'
CA='6aab410b7d58b0f44930f5e7'; PA='6aab40a3e43d174ab374a81a'; CAT='6aaa612ee43d174ab374a1e5'; PAR='6aaa62f67d58b0f44930f094'; COA='6b2c71f660452c88e55954fd'
f=Flow('6b20bbea7550ca82e6268832','HR-B7','hr'); TR=f.id('发起节点'); PR=f.id('The category'); G=f.id('What the category gives')
def cond(node,name,fid,fname,ftype,cid,vals=(),act='406',enum=0):
    return {'nodeId':node,'nodeName':name,'nodeType':7,'appType':1,'actionId':act,'filedId':fid,'filedValue':fname,'sourceType':0,'filedTypeId':ftype,'enumDefault':enum,'conditionId':cid,'conditionValues':list(vals)}
def path(nid,name,conds):
    r=f.set(nid,lambda d:(d.pop('conditions',None),d.update(name=name,operateCondition=[conds] if conds else [])))
    print('   path',name,[(c['filedValue'],c['conditionId']) for g in r.get('conditions') or [] for c in g])
def branch(after,name,gt,n=2):
    had=set(f.nodes); g=f.add(after,BRANCH,name,None,extra={'gatewayType':gt})
    while True:
        ps=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]
        if len(ps)>=n: return g,ps
        k=set(f.nodes); _fn.add_node(s,f.wid,PATH,g); f._read(); f.added|=set(f.nodes)-k
def find(after,name,ws,src=None,fid=None,srcname=''):
    cs=[cond('',name,'rowid','Record ID',2,'1',[{'nodeId':src,'nodeName':srcname,'nodeType':7,'appType':1,'actionId':'406','controlId':fid,'controlName':'','sourceType':0}])] if src else [cond('',name,'6ad980d7021d1ae0606cc6d9','Company Name',2,'7')]
    return f.add(after,SEARCH,name,dict(appId=ws,appType=1,actionId='406',executeType=2,filters=[{'spliceType':1,'conditions':[cs]}]),action='406',ws=ws)
def write(p,name,src,srcname,fid,ws):
    n=f.add(p,ACTION,name,None,action='2',ws=EX)
    old=copy.deepcopy(f.d(f.id('6b20bbf77550ca82e62688ba'))['fields'][0]); old.update(nodeId=src,sureNodeId=src,nodeName=srcname,nodeAppId=ws,fieldValueId=fid,fieldValueName='Expense Account')
    r=f.set(n,dict(appId=EX,appType=1,actionId='2',selectNodeId=TR,fields=[old])); print('   stored',[(x['fieldId'][-4:],x['nodeName'],x['fieldValueId'][-4:]) for x in r['fields']])
names=['It has no expense account','Has it a product category?','Yes','No','Its product category','Is that below another one?','The category above it','The company','Whose account?','The product category','The one above','Nobody has one','Account of the']
try:
    k=set(f.nodes); _fn.add_node(s,f.wid,PATH,G); f._read(); p0=[i for i in f.nodes if i not in k][0]; f.added.add(p0)
    path(p0,'It has no expense account',[cond(PR,'The category',PA,'Expense Account',29,'32',enum=1)])
    PRODS='6aaa612ee43d174ab374a1e6'
    s1=f.add(p0,SEARCH,'Its product category',dict(appId=PC,appType=1,actionId='406',executeType=2,filters=[{'spliceType':1,'conditions':[[cond('','Its product category',PRODS,'Products',29,'33',[{'nodeId':PR,'nodeName':'The category','nodeType':7,'appType':1,'actionId':'406','controlId':'rowid','controlName':'Record ID','sourceType':0}],enum=2)]]}]),action='406',ws=PC)
    co=find(s1,'The company',CO)
    g,ps=branch(co,'Whose account?',2,4)
    path(ps[0],'The product category has one',[cond(s1,'Its product category',CA,'Expense Account',29,'31',enum=1)]); write(ps[0],'Account of the product category',s1,'Its product category',CA,PC)
    path(ps[1],'It is below another one',[cond(s1,'Its product category',PAR,'Parent Category',29,'31',enum=1)])
    s2=find(ps[1],'The category above it',PC,s1,PAR,'Its product category')
    g2,qs=branch(s2,'Has that one?',2,3)
    path(qs[0],'The one above has one',[cond(s2,'The category above it',CA,'Expense Account',29,'31',enum=1)]); write(qs[0],'Account of the category above',s2,'The category above it',CA,PC)
    for p,n in ((qs[1],'The company has one instead'),(ps[2],'The company has one')):
        path(p,n,[cond(co,'The company',COA,'Expense Account',29,'31',enum=1)]); write(p,'Account of the company',co,'The company',COA,CO)
    path(qs[2],'Nobody has one',[]); path(ps[3],'Nobody has one',[])
    f.show(); print(f.check())
    for x in (s1,s2,co): print(f.nodes[x]['name'],[(c['filedValue'],c['conditionId'],[v.get('controlId') for v in c['conditionValues']]) for b in f.d(x)['filters'] for g in b['conditions'] for c in g],f.d(x)['executeType'])
    if '--publish' in sys.argv: f.publish(names+['The product category has one','The one above has one','The company has one','It is below another one','Has that one?'],'An expense whose category has no expense account of its own takes the one of the product category, the category above it, or the company')
    else: f.drop()
except BaseException:
    import traceback; traceback.print_exc(); f.drop()
