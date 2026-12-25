from fixlib import *
f=Flow('6b250ee9e4b29d3f7d947e3e','WMSB-B4','wms')
ST='6b250ee9e4b29d3f7d947e40'; LOC='6ac322810e590eb436fe2d65'; SM='6ac3228d6f62fbbb4fe6e613'
try:
    add=f.id('Add the next move (Waiting)')
    od=f.d('Operation type of the rule')
    g=f.add(add,ACTION,'Where the rule brings it',action='20',ws=od['appId'])
    x=copy.deepcopy(od['fields'][0]); x['fieldId']='6ac327670e590eb436fe2fe4'
    f.set(g,lambda d:d.update(appId=od['appId'],appType=1,actionId='20',selectNodeId=od['selectNodeId'],executeType=2,fields=[x]))
    had={r['id'] for r in f.rows if r['type']==PATH}
    b=f.add(g,BRANCH,'Is its final place inside that place?',extra={'gatewayType':2})
    p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2,p
    con=[[{'nodeId':ST,'nodeName':'Subprocess','nodeType':0,'appType':1,'actionId':'400','filedId':'6b2bda2dee32e0febcf2de2a','filedValue':'Final Location Path (Service)','filedTypeId':2,'enumDefault':0,'sourceType':30,'conditionId':'5',
      'conditionValues':[{'nodeId':g,'nodeName':'Where the rule brings it','nodeType':6,'appType':1,'actionId':'20','controlId':'6b2ca096ee32e0febcf47dc1','controlName':'Paths below begin with (Service)','sourceType':0,'value':None,'type':None}]}]]
    f.set(p[0],lambda d:d.update(name='Yes: straight to it',operateCondition=con,conditions=con)); f.set(p[1],lambda d:d.update(name='No: where the rule says',operateCondition=[],conditions=[]))
    ref=copy.deepcopy([z for z in f.d(add)['fields'] if z['fieldId']=='6ac327555e337edf2bf1bf4a'][0]); ref['fieldId']='6ac327555e337edf2bf1bf48'
    u=f.add(p[0],ACTION,'It goes to its final place',action='2',ws=SM)
    f.set(u,lambda d:d.update(appId=SM,appType=1,actionId='2',selectNodeId=add,fields=[ref]))
    f.show(); print(json.dumps(f.det[p[0]],ensure_ascii=False)[:900]); print(json.dumps({k:v for k,v in f.det[u].items() if v},ensure_ascii=False)[:700]); print(json.dumps({k:v for k,v in f.det[g].items() if v},ensure_ascii=False)[:500])
    f.publish([f.nodes[i]['name'] for i in f.added],'Goods with a final place inside the destination of the push rule (a shelf) go straight to it')
except BaseException as e: print('ERR',repr(e)[:900]); f.drop()
