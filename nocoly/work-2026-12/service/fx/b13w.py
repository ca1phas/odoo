from fixlib import *
f=Flow('6b2a78e5e4b29d3f7d773591','PRJ-B13','service'); al=ws_id('Analytic Lines')
try:
    ids={}
    def mk(after,name,base,key):
        nid=f.add(after,FORMULA,name,None,action='107',ws=al); b=f.d(base)
        flt=json.loads(json.dumps(b['filters']).replace(b['id'] if b.get('id') else f.id(base),nid).replace(base,name))
        g=flt[0]['conditions'][0]; e=copy.deepcopy(g[0]); e.update(filedId='6b20095da62994a5e39a4116',filedValue='Category',sourceType=0,advancedSetting={},filedTypeId=11,enumDefault=0,conditionId='1',conditionValues=[{'nodeId':'','nodeName':'','nodeType':None,'appType':None,'actionId':'','controlId':'','controlName':'','sourceType':None,'value':{'key':key,'value':'Customer Invoice' if key[0]=='5' else 'Vendor Bill','isDeleted':False},'type':None}]); g.append(e)
        cfg={k:copy.deepcopy(v) for k,v in b.items() if k not in('id','name','selectNodeId','selectNodeObj') }; cfg['filters']=flt; f.set(nid,cfg); return nid
    a=mk('Balance, every item','Credit notes, every item','Debit, every item','5cb7661a-78be-43e1-a925-d52806b6b268')
    b=mk('Credit notes, every item','Refunds, every item','Credit, every item','8d766ac0-59f7-4cde-8419-0c494b86ad01')
    def keep(d):
        t=next(x for x in d['fields'] if x['fieldId']=='6b2a784760452c88e555a4c8')
        for fid,n in(('6b2de8c6ee32e0febcf4ec21',a),('6b2de8c6ee32e0febcf4ec22',b)):
            y=copy.deepcopy(t); y.update(fieldId=fid,fieldValue='$%s-number_fx_id$'%n,alias='',desc=''); d['fields'].append(y)
    f.set('Keep the figures',keep)
    for i in (a,b):
        d=f.d(i); print(d['name'],d['reportControlId'],[(c['filedId'][-4:],c['conditionId'],str(c['conditionValues'])[:160]) for c in d['filters'][0]['conditions'][0]])
    f.publish(['Credit notes, every item','Refunds, every item','Keep the figures'],'Accounts with many items: credit notes and refunds are added up too')
except BaseException as e: print('ERR',str(e)[:900]); f.drop()
p=Sheet('Projects','PRJ-B13','service')
p.change({'Revenue':{'sourceControlId':'6b2de8c760452c88e55a2099'},'Costs':{'sourceControlId':'6b2de8c760452c88e55a209a'}},'Revenue less credit notes, costs less refunds')
