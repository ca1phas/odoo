# MASTER-B25: the new workflow for attribute values that came in without their attribute
from lc import *
from crmnew import cond, ref
AV=ws_id('Attribute Values'); w=Sheet(AV); C={c['controlName']:c for c in w.controls}
A,VAL,PR,SQ,AC=[C[n]['controlId'] for n in ('Attribute','Value','Default Extra Price','Sequence','Active')]
N='Products - An attribute value without its attribute is archived'
F='lc_b25.id'
if not os.path.exists(F):
    assert not any(x['name']==N for x in flows())
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','An attribute value that was brought in without its attribute (a file without the column Attribute) is archived after a minute, and whoever brought it in gets one notice for the whole file. Values added on the form of an attribute are left alone.'],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); open(F,'w').write(d.get('id') if isinstance(d,dict) else d)
wid=open(F).read().strip(); print('WID',wid); lock(wid,'MASTER-B25','master')
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'MASTER-B25','master',set(),set(); f.info=dict(name=N,on=False,version=''); f.before={}; f._read()
st=next(i for i,r in f.nodes.items() if r['type']==0); SN='A value is made without the form and without its attribute'
if len(f.nodes)==1:
    e=lambda c,cid: cond(st,0,c['controlId'],c['controlName'],c['type'],cid,(),'',c.get('enumDefault',0))
    start=[[e(C['Attribute'],'32'),e(C['Active'],'30')],[e(C['Attribute'],'32'),e(C['Default Extra Price'],'8'),e(C['Sequence'],'8')]]
    fn.save_node(s,wid,st,0,{'appId':AV,'appType':1,'triggerId':'1','assignFieldIds':[],'operateCondition':start,'returns':[]},name=SN); f._read()
    z={'fieldValue':'','fieldNodeId':'','fieldControlId':''}
    d1=f.add(st,DELAY,'Its other fields are filled in first',action='301'); f.set(d1,{'actionId':'301','numberFieldValue':dict(z),'hourFieldValue':dict(z),'minuteFieldValue':{**z,'fieldValue':'1'},'secondFieldValue':dict(z)})
    u=f.add(d1,MANY,'It is archived when it still has no attribute',action='412',ws=AV)
    f.set(u,{'appId':AV,'appType':1,'actionId':'412','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(u,13,'rowid','Record ID',2,'1',[ref(st,0,'rowid','Record ID')],'412'),cond(u,13,A,'Attribute',29,'32',(),'412',1)]]}],'fields':[{'fieldId':AC,'type':36,'enumDefault':0,'fieldValue':'0'}]})
    d2=f.add(u,DELAY,'The others of the file get there too',action='301'); f.set(d2,{'actionId':'301','numberFieldValue':dict(z),'hourFieldValue':dict(z),'minuteFieldValue':dict(z),'secondFieldValue':{**z,'fieldValue':'20'}})
    g=f.add(d2,MANY,'Archived values without an attribute, the newest first',action='400',ws=AV)
    f.set(g,{'appId':AV,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(g,13,A,'Attribute',29,'32',(),'400',1),cond(g,13,AC,'Active',36,'30',(),'400'),cond(g,13,'caid','Created by',26,'9',[ref(st,0,'caid','Created by')],'400')]]}],
             'sorts':[{'controlId':'ctime','controlType':16,'isAsc':False},{'controlId':'rowid','controlType':2,'isAsc':False}],'numberFieldValue':{**z,'fieldValue':'100'}})
    c=f.add(g,CODE,'Is it the last of its file?',action='102')
    f.set(c,{'actionId':'102','code':open('work_lc/names.js').read(),'maxRetries':1,'inputDatas':[{'name':'me','value':f'${st}-rowid$'},{'name':'made','value':f'${st}-ctime$'},{'name':'ids','value':f'${g}-rowid$'},{'name':'names','value':f'${g}-{VAL}$'},{'name':'times','value':f'${g}-ctime$'}]})
    f.results(c,{'me':'aaaaaaaa-0000-4000-8000-000000000001','made':'2026-12-25 23:00:00','ids':'["aaaaaaaa-0000-4000-8000-000000000001"]','names':'["Red"]','times':'["2026-12-25 23:00:00"]'}); f._read()
    b=f.add(c,BRANCH,'Does it speak for its file?',extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['type']==PATH]
    con=[[cond(c,14,'mine','mine',1,'1',[{'value':'1'}],'102')]]
    f.set(p[0],lambda d:d.update(name='Yes, the last one',operateCondition=con,conditions=con)); f.set(p[1],lambda d:d.update(name='No, another one does',operateCondition=[],conditions=[]))
    f.add(p[0],CC,'Attribute values without an attribute',{'appType':1,'sendContent':f'${c}-text$','accounts':[{'type':6,'entityId':st,'entityName':SN,'roleId':'caid','roleTypeId':0,'roleName':'Creator','avatar':'','count':0,'controlType':26,'flowNodeType':0,'appType':1}],'showTitle':True})
f._read(); f.show()
print(f.check()[1][:500])
