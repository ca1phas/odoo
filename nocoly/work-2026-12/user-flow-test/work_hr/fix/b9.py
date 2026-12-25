import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import hap_cli.core.flow_node as _fn
V='6b202bbd7b41a95eb722c7ad'; SHIFT=1; F={'emp':'6b202bbd6833155b66a645be','act':'6b202bbd6833155b66a645c9','day':'6b202f46a62994a5e39a4fb8','wage':'6b202bbd6833155b66a645c3','ctype':'6b202bbd6833155b66a645c4','struct':'6b202bbd6833155b66a645c6','hours':None,'start':'6b202bbd6833155b66a645c0','end':'6b202bbd6833155b66a645c1','trial':'6b202bbd6833155b66a645c2','text':'6b2ab327bb0a1fd6d9c22792'}
w=Sheet('Employee Versions','HR-B9','hr'); F['hours']=w.c('Working Hours')['controlId']
f=Flow('6b202d0aa7d279fdd1bf5188','HR-B9','hr')
TR=f.id('发起节点'); DN=f.id("This version's day number")
def cond(node,name,ntype,act,fid,fname,ftype,cid,vals=(),enum=0):
    return {'nodeId':node,'nodeName':name,'nodeType':ntype,'appType':1 if ntype!=14 else 11,'actionId':act,'filedId':fid,'filedValue':fname,'sourceType':0,'filedTypeId':ftype,'enumDefault':enum,'conditionId':cid,'conditionValues':list(vals)}
def path(nid,name,conds):
    r=f.set(nid,lambda d:(d.pop('conditions',None),d.update(name=name,operateCondition=[conds] if conds else [])))
    print('   path',name,[(c['filedValue'],c['conditionId']) for g in r.get('conditions') or [] for c in g])
def items(gw): 
    return [r['id'] for r in f.rows if r['id'] in f.nodes and r['type']==PATH and r['id'] in NEW]
def branch(after,name,gt):
    global NEW
    had=set(f.nodes); g=f.add(after,BRANCH,name,None,extra={'gatewayType':gt}); NEW=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]; return g,NEW
try:
    g,(p1,p2)=branch(DN,'A new version?',2)
    path(p1,'New',[cond(TR,'发起节点',0,'',F['day'],'Effective Day',6,'8')]); path(p2,'Changed later',[])
    sr=f.add(p1,SEARCH,'The version before it',None,action='406',ws=V)
    def ch(d):
        src=f.d('Latest active version that has started')
        fl=copy.deepcopy(src['filters']); cs=fl[0]['conditions'][0]; fl[0]['spliceType']=1
        for c in cs: c['nodeName']='The version before it'
        cs[2]['conditionValues'][0].update(nodeId=DN,nodeName="This version's day number")
        cs.append({'nodeId':'','nodeName':'The version before it','nodeType':7,'appType':1,'actionId':'406','filedId':'rowid','filedValue':'Record ID','sourceType':0,'filedTypeId':2,'enumDefault':0,'conditionId':'2','conditionValues':[{'nodeId':TR,'nodeName':'发起节点','nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0}]})
        d.update(appId=V,appType=1,actionId='406',filters=fl,sorts=src['sorts'],executeType=2)
    f.set(sr,ch)
    g2,(q1,q2)=branch(sr,'Is there one?',2)
    path(q1,'Take over what is empty',[cond(sr,'The version before it',7,'406','rowid','Record ID',2,'7')]); path(q2,'The first version',[])
    JS="""// What of the contract before it the new version takes over: only while that contract still runs on the first day of the new version
const num = v => { const m = String(v || '').match(/^(\\d{4})-(\\d\\d)-(\\d\\d)/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 - Date.UTC(2000, 0, 1) / 864e5 + SHIFT : null; };
const two = v => String(v || '').split('/').map(x => x.trim());
const [before, typed, first] = String(input.versions || '').split('|'), day = Number(first);
if (!(day > 0)) throw new Error('The dates of the two versions did not arrive: ' + input.versions);
const [oldStart, oldEnd] = two(before), [newStart, newEnd] = two(typed);
const runs = num(oldStart) !== null && num(oldStart) <= day && (num(oldEnd) === null || num(oldEnd) >= day);
const same = runs && (num(newStart) === null || num(newStart) === num(oldStart));
output = { start: runs && num(newStart) === null ? 'yes' : 'no', end: same && num(oldEnd) !== null && num(newEnd) === null ? 'yes' : 'no', trial: same ? 'yes' : 'no' };
""".replace('SHIFT',str(SHIFT)).replace('\\\\','\\')
    cn=f.add(q1,CODE,'What of its contract goes on',None,action='102')
    inp=[{'name':'versions','value':f"${sr}-{F['text']}$|${TR}-{F['text']}$|${DN}-number_fx_id$"}]
    tm={'versions':'2026-12-01/2027-11-30|/|9850'}
    f.set(cn,lambda d:(d.update(actionId='102',inputDatas=inp,code=JS,testMap=tm,maxRetries=1)))
    assert 'const runs' in f.code(cn), f.code(cn)[:200]
    for b,ty,da in [('2026-12-01/2027-11-30','/',9850),('2026-12-01/','/',9850),('2026-01-01/2026-12-10','/',9850),('2026-12-01/2027-11-30','2026-12-01/2028-01-01',9850),('/','/',9850),('2026-12-01/2027-11-30','/',9850)]:
        r=_fn.test_code(s,f.wid,cn,JS,[dict(name='versions',value=f'{b}|{ty}|{da}')],'102'); print(b,ty,[(c.get('controlId'),c.get('value')) for c in (r.get('data',r) or {}).get('controls',[])] or json.dumps(r)[:300])
    g3,ps=branch(cn,'Each one that is empty',1)
    def upd(p,name,keys):
        def ch(d):
            fs=[]
            for k in keys:
                c=w.c2[F[k]]; fs.append({'fieldId':F[k],'type':c['type'],'enumDefault':c.get('enumDefault') or 0,'nodeAppType':1,'nodeId':sr,'nodeAppId':V,'fieldValueId':F[k],'fieldValue':'','nodeName':'The version before it','fieldValueName':c['controlName'],'nodeTypeId':7,'nodeActionId':'406','sureNodeId':sr,'isClear':False})
            d.update(appId=V,appType=1,actionId='2',selectNodeId=TR,fields=fs)
        n=f.add(p,ACTION,name,None,action='2',ws=V); r=f.set(n,ch); print('   stored',[(x['fieldId'][-6:],x['nodeId'][-6:],x['fieldValueId'][-6:]) for x in r['fields']])
    w.c2={c['controlId']:c for c in [w.c(n) for n in ['Wage','Contract Type','Salary Structure Type','Working Hours','Contract Start Date','Contract End Date','End of Trial Period']]}
    plan=[('No wage typed','Wage of the version before',['wage'],[cond(TR,'发起节点',0,'',F['wage'],'Wage',8,'8')]),
      ('No contract type','Contract type of the version before',['ctype'],[cond(TR,'发起节点',0,'',F['ctype'],'Contract Type',29,'32',enum=1)]),
      ('No salary structure','Salary structure of the version before',['struct'],[cond(TR,'发起节点',0,'',F['struct'],'Salary Structure Type',29,'32',enum=1)]),
      ('No working hours','Working hours of the version before',['hours'],[cond(TR,'发起节点',0,'',F['hours'],'Working Hours',29,'32',enum=1)]),
      ('The contract goes on','Start of its contract',['start'],[cond(cn,'What of its contract goes on',14,'102','start','start',2,'1',[{'value':'yes'}])]),
      ('Its end too','End of its contract',['end'],[cond(cn,'What of its contract goes on',14,'102','end','end',2,'1',[{'value':'yes'}])]),
      ('Its trial period too','Trial period of its contract',['trial'],[cond(cn,'What of its contract goes on',14,'102','trial','trial',2,'1',[{'value':'yes'}]),cond(TR,'发起节点',0,'',F['trial'],'End of Trial Period',15,'8')]),
      ('Go on',None,[],[])]
    while len(ps)<len(plan):
        had=set(f.nodes); _fn.add_node(s,f.wid,PATH,g3); f._read(); new=[i for i in f.nodes if i not in had]; f.added|=set(new); ps+=new
    for p,(n,u,k,c) in zip(ps,plan):
        path(p,n,c)
        if u: upd(p,u,k)
    f.show(); print(f.check())
    if '--publish' in sys.argv: f.publish(['A new version?','New','Changed later','The version before it','Is there one?','Take over what is empty','The first version','What of its contract goes on','Each one that is empty']+[x for p in plan for x in p[:2] if x],'A new version takes over what is not typed from the version before it')
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
