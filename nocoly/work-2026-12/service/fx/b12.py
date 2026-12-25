from fixlib import *
import sys
f=Flow('6b2b0e9ee4b29d3f7dfa2f49','PRJ-B12','service'); ST='6b2b0e9ee4b29d3f7dfa2f4a'; LINE='6ab2cbdfbd43f55762240235'; IL='6aaa2b50e54d2a34fa4e0221'
D,PJ,TK=ws_id('Analytic Distributions'),ws_id('Projects'),ws_id('Tasks')
def cv(node,nname,ctl,cname,nt,act,app=1): return {'nodeId':node,'nodeName':nname,'nodeType':nt,'appType':app,'actionId':act,'controlId':ctl,'controlName':cname,'sourceType':0,'value':None,'type':None}
def cond(nid,nname,nt,act,fid,fname,ft,cid,vals=(),en=1): return {'nodeId':nid,'nodeName':nname,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':fname,'sourceType':0,'advancedSetting':{},'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'value':None,'conditionValues':list(vals)}
def flt(*c): return [{'spliceType':1,'conditions':[list(c)]}]
line=lambda: cv(ST,'A line is made from an order',LINE,'Sales Order Lines',0,None)
try:
    a=f.add('The same for the line of the invoice',SEARCH,"A share of the order's line",None,action='406',ws=D)
    f.set(a,{'appId':D,'actionId':'406','executeType':2,'filters':flt(cond(a,"A share of the order's line",7,'406','6b2b0dd24c38d63d3e7f615e','Order Line',29,'33',[line()]))})
    f.add(a,BRANCH,"Has the order's line no share?")
    def last(t,n=1): return [i for i in f.nodes if f.nodes[i]['type']==t and i in f.added][-n:]
    b=last(BRANCH)[0]; p=[i for i in f.nodes if f.nodes[i]['type']==PATH and i in f.added]; y,no=p[0],p[1]
    f.set(y,{'name':'No share','operateCondition':[[cond(a,"A share of the order's line",7,'406','rowid','Record ID',2,'8',(),0)]]}); f.set(no,{'name':'It has one'})
    m1=f.add(y,MANY,'Projects that name the line',None,action='400',ws=PJ)
    base=f.d("The shares of the sales order's line"); 
    def many(nid,app,nm,*c):
        cfg={k:copy.deepcopy(v) for k,v in base.items() if k not in('id','name','selectNodeId','selectNodeObj')}; cfg.update(appId=app,filters=flt(*c)); f.set(nid,cfg)
    many(m1,PJ,'',cond(m1,'Projects that name the line',13,'400','6b2b296c60452c88e5560575','Sales Order Item',29,'33',[line()]),cond(m1,'Projects that name the line',13,'400','6b201ca7050e3b2a11d0d7b3','Analytic Account',29,'31'))
    m2=f.add(m1,MANY,'Tasks that name the line',None,action='400',ws=TK)
    many(m2,TK,'',cond(m2,'Tasks that name the line',13,'400','6b2b297260452c88e5560594','Sales Order Item',29,'33',[line()]),cond(m2,'Tasks that name the line',13,'400','6b201cbbe65be97d24838926','Project',29,'31'))
    c=f.add(m2,CODE,'Is it one project?',None,action='102')
    code='''// The project whose account an invoice line gets when its order line has no shares: the only one that names the order line, itself or by a task.
// In: projects (record ids), tasks (the projects of the tasks). Out: project, its record id, or - when there is none or more than one.
var seen = [];
function take(v) {
  if (v === undefined || v === null || v === '') return;
  if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) take(v[i]); return; }
  if (typeof v === 'object') { take(v.sid || v.rowid || ''); return; }
  var m = String(v).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) || [];
  for (var k = 0; k < m.length; k++) if (seen.indexOf(m[k]) < 0) seen.push(m[k]);
}
take(input.projects); take(input.tasks);
output = {project: seen.length === 1 ? seen[0] : '-'};
'''
    f.set(c,{'actionId':'102','code':code,'inputDatas':[{'name':'projects','value':'$%s-rowid$'%m1,'type':None,'nodeId':''},{'name':'tasks','value':'$%s-6b201cbbe65be97d24838926$'%m2,'type':None,'nodeId':''}]})
    from fixlib import _fn
    r=_fn.test_code(s,f.wid,c,code,[{'name':'projects','value':'["d1e96850-e8e0-48a5-9262-94089bc0c2ed"]','type':None},{'name':'tasks','value':'[{"sid":"d1e96850-e8e0-48a5-9262-94089bc0c2ed"}]','type':None}],action_id='102'); print('TEST',str(r)[:300])
    f._read(); f.set(c,lambda d:d.update(code=code)); print('outputs',[(x.get('controlId'),x.get('type')) for x in (_fn.get_node_detail(s,f.wid,c,CODE).get('controls') or [])])
    p2=f.add(c,SEARCH,'That project, with its account',None,action='406',ws=PJ); nm='That project, with its account'
    f.set(p2,{'appId':PJ,'actionId':'406','executeType':2,'filters':flt(cond(p2,nm,7,'406','rowid','Record ID',2,'1',[cv(c,'Is it one project?','project','project',14,'102',12)],0),cond(p2,nm,7,'406','6b201ca7050e3b2a11d0d7b3','Analytic Account',29,'31'))})
    was=set(f.nodes); f.add(p2,BRANCH,'Is there one?'); q=[i for i in f.nodes if i not in was and f.nodes[i]['type']==PATH]
    f.set(q[0],{'name':'Yes, one','operateCondition':[[cond(p2,nm,7,'406','rowid','Record ID',2,'7',(),0)]]}); f.set(q[1],{'name':'No, none or more'})
    act="All of it goes to that project's account"
    n=f.add(q[0],ACTION,act,None,action='1',ws=D); src=f.d('The same for the line of the invoice')
    def ch(d):
        d['appId']=D; d['actionId']='1'; d['selectNodeId']=''
        F=[]
        for x in src['fields']:
            x=copy.deepcopy(x)
            if x['fieldId']=='6b292ebebb0a1fd6d9c12070': x.update(nodeId=p2,nodeName=nm,nodeAppId=PJ,nodeAppType=1,nodeTypeId=7,nodeActionId='406',fieldValueId='6b201ca7050e3b2a11d0d7b3',fieldValueName='Analytic Account',fieldValueType='29',sureNodeId=p2)
            if x['fieldId']=='6b292ebebb0a1fd6d9c12072': x.update(nodeId='',nodeName='',nodeAppId='',nodeAppType=0,nodeTypeId=0,nodeActionId='',fieldValueId='',fieldValueName='',fieldValueType='',fieldValue='100',sureNodeId='')
            F.append(x)
        d['fields']=F
    f.set(n,ch); f.show()
    print([(x['fieldId'][-4:],x['nodeName'],x['fieldValueId'][-6:],x['fieldValue']) for x in f.d(n)['fields']])
    for i in (a,m1,m2,p2): print(f.nodes[i]['name'],[(x['filedValue'],x['conditionId'],[(v['nodeName'],v['controlId']) for v in x['conditionValues']]) for x in f.d(i)['filters'][0]['conditions'][0]])
    for i in (y,q[0]): print(f.nodes[i]['name'],[(x['nodeName'],x['filedValue'],x['conditionId']) for x in f.d(i)['conditions'][0]])
    if 'go' in sys.argv: f.publish([f.nodes[i]['name'] or 'x' for i in f.added],"A line whose order line has no shares takes the account of the project that names the order line")
    else: f.drop()
except BaseException as e:
    print('ERR',repr(e)[:900]); f.drop(); raise SystemExit(1)
