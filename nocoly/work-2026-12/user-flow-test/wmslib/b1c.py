from fixlib import *
from fixlib import _fn
src=Flow.__new__(Flow); src.wid='6b2cb76cffa867db9100ead1'; src._read()
f=Flow('6b22140b663670b2ce7f949e','WMSC-B1','wms')
ST='6b22140b663670b2ce7f949f'; NO='6b221410663670b2ce7fafb2'; RULES='6ac325100e590eb436fe2eff'; VAR='6aa90c161204328eb1af1b82'; LOC='6ac322810e590eb436fe2d65'; WH='6ac3227b896787ba363048f6'
def ref(n,t,act,c,name): return {'nodeId':n,'nodeName':name,'nodeType':t,'appType':1,'actionId':act,'controlId':c,'controlName':'','sourceType':0,'value':None,'type':None}
def cond(n,fid,fname,typ,cid,vals,enum=0): return {'nodeId':n,'nodeName':'','nodeType':7,'appType':1,'actionId':'406','filedId':fid,'filedValue':fname,'filedTypeId':typ,'enumDefault':enum,'sourceType':0,'conditionId':cid,'conditionValues':vals}
def find(after,name,ws,cs):
    n=f.add(after,SEARCH,name,action='406',ws=ws); k=[cs(n)]
    f.set(n,lambda d:d.update(appId=ws,appType=1,actionId='406',executeType=2,conditions=k,filters=[])); return n
def sub(after,name,frm,like):
    o=src.d(like); n=f.add(after,SUB,name,ws=RULES)
    f.set(n,lambda d:d.update({**{k:o[k] for k in('appId','appType','executeType','subProcessId','subProcessName','nextExecute','executeAllCount','executeAll','fromTrigger') if k in o},'selectNodeId':frm,'subProcessVariables':[],'fields':[]})); return n
def tst(n,vals):
    d=f.d(n); r=_fn.test_code(s,f.wid,n,d['code'],[{'name':i['name'],'value':vals.get(i['name'],''),'type':i.get('type')} for i in d['inputDatas']],action_id='102'); f._read(); print('   results',[c['controlId'] for c in f.det[n].get('controls') or []]); 
try:
    p=find(NO,'Its product',VAR,lambda n:[cond(n,'rowid','Record ID',2,'1',[ref(ST,0,'','6ac3276791143e1169ecc24b','Trigger by worksheet')])])
    l=find(p,'Where it was scrapped',LOC,lambda n:[cond(n,'rowid','Record ID',2,'1',[ref(ST,0,'','6ac3276791143e1169ecc241','Trigger by worksheet')])])
    c=f.add(l,CODE,'Which warehouse is that?',action='102')
    f.set(c,{'actionId':'102','code':"// The path of a location begins with the short name of its warehouse.\nvar p=String(input.path==null?'':input.path).trim();\noutput={wh:p.split('/')[0].trim()||'none'};\n",'inputDatas':[{'name':'path','value':f'${l}-6ac322a50e590eb436fe2d77$'}],'maxRetries':1}); tst(c,{'path':'UWA/Stock/Shelf B'})
    w=find(c,'Its warehouse',WH,lambda n:[cond(n,'6ac322a5896787ba36304903','Short Name',2,'1',[{'nodeId':c,'nodeName':'Which warehouse is that?','nodeType':14,'appType':12,'actionId':'102','controlId':'wh','controlName':'wh','sourceType':0,'value':None,'type':None}])])
    vs=src.d('Its first vendor'); vsid=src.id('Its first vendor'); psid=src.id('Its product')
    v=f.add(w,SEARCH,'Its first vendor',action='406',ws=vs['appId'])
    cs=json.loads(json.dumps(vs['conditions']).replace(vsid,v).replace(psid,p)); f.set(v,lambda d:d.update(appId=vs['appId'],appType=1,actionId='406',executeType=2,conditions=cs,filters=[],sorts=vs.get('sorts') or []))
    # the rule for this one time
    ad=src.d('A rule for this one operation'); a=f.add(v,ACTION,'A rule for this one time',action='1',ws=RULES); fl=json.loads(json.dumps(ad['fields']).replace(vsid,v).replace(psid,p))
    whold=[x for x in fl if x['fieldId']=='6ac3276c91143e1169ecc271'][0]; me=[x for x in fl if x['fieldId']=='6ac3276c91143e1169ecc267'][0]
    print('copy of',{k:v2 for k,v2 in me.items() if v2}); 
    for x in fl:
        if x['fieldId']=='6ac32516896787ba36304a86': x['fieldValue']=f'${ST}-6ac5b6886f62fbbb4fe71c16$'
        if x['fieldId']=='6ac3276c91143e1169ecc265': x.update(nodeId=ST,sureNodeId=ST,nodeName='Trigger by worksheet',nodeAppId='6ac3253c6f62fbbb4fe6e6cc',fieldValueId='6ac3276791143e1169ecc241',fieldValueName='Source Location',nodeTypeId=0,nodeActionId='')
        if x['fieldId']=='6ac3276c91143e1169ecc271': x.update(copy.deepcopy(me)); x.update(fieldId='6ac3276c91143e1169ecc271',alias=whold.get('alias'),nodeId=w,sureNodeId=w,nodeName='Its warehouse',nodeAppId=WH)
        if x['fieldId']=='6b2caf0660452c88e559baa4': x.update(fieldValue='',nodeId='',fieldValueId='')
    f.set(a,lambda d:d.update(appId=RULES,appType=1,actionId='1',fields=fl))
    one=lambda n:[cond(n,'rowid','Record ID',2,'1',[ref(a,6,'1','rowid','A rule for this one time')])]
    m=f.add(a,MANY,'That rule, just made',action='400',ws=RULES); k=[{**x,'nodeType':13,'actionId':'400'} for x in one(m)]
    f.set(m,lambda d:d.update(appId=RULES,appType=1,actionId='400',filters=[{'spliceType':1,'conditions':[k]}]))
    r1=sub(m,"It takes the product's route",m,'It takes the product')
    h=find(r1,'That rule, when it has a route',RULES,lambda n:one(n)+[cond(n,'6ac3276c91143e1169ecc26d','Route',29,'31',[],1)])
    had={r['id'] for r in f.rows if r['type']==PATH}
    b=f.add(h,BRANCH,'Has that rule a route now?',extra={'gatewayType':2}); q=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(q)==2,q
    yes=[[cond(h,'rowid','Record ID',2,'7',[])]]
    f.set(q[0],lambda d:d.update(name='Yes, it has',operateCondition=yes,conditions=yes)); f.set(q[1],lambda d:d.update(name='No, it has none',operateCondition=[],conditions=[]))
    sub(q[0],'Where it is supplied from',m,'Where it is supplied from')
    o=sub(b,'Order it',m,'Order it')
    json.dump(dict(p=p,l=l,c=c,w=w,v=v,a=a,m=m,h=h,b=b,q=q,o=o,added=sorted(f.added)),open('wmslib/b1c.json','w'))
    f.show()
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
