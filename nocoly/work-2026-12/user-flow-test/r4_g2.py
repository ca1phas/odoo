from crmnew import *
W=Sheet('Sales Teams','CRM-G2','crm'); M=W.c('Members'); A=W.c('Active'); N='Already in Other Teams'
if not any(c['controlName']==N for c in W.controls):
    W.add([dict(controlName=N,type=29,enumDefault=2,enumDefault2=10,dataSource=W.id,alias='member_warning',fieldPermission='101',size=12,row=5,col=0,required=False,strDefault='000',showControls=[W.c('Team Leader')['controlId'],M['controlId']],
      desc='A person can be in one team only. Saving takes the people named under Members out of these teams.',advancedSetting={'hide':'0','showtype':'1','sorttype':'zh','scanlink':'1','scancontrol':'1','allowdelete':'0','allowexport':'0','allowedit':'0','showquick':'1','allowlink':'0','bidirectional':'0'})],'names the other teams of the members')
W.load(); F=W.c(N)
b=dict(dateRange=0,dateRangeType=0,value='',minValue='',maxValue='',isAsc=False,advancedSetting={},isGroup=False,groupFilters=[])
if not (F['advancedSetting'].get('dynamicsrc')):
    r=s.api_call('Worksheet','SaveQuery',{'id':'','worksheetId':W.id,'controlId':F['controlId'],'controlType':29,'sourceId':W.id,'sourceType':2,'items':[
      {**b,'controlId':M['controlId'],'dataType':26,'spliceType':1,'filterType':2,'values':[],'dynamicSource':[{'rcid':'','cid':M['controlId'],'staticValue':'','isAsync':False,'type':0}],'emptyRule':3},
      {**b,'controlId':'rowid','dataType':2,'spliceType':1,'filterType':6,'values':[],'dynamicSource':[{'rcid':'','cid':'rowid','staticValue':'','isAsync':False,'type':0}],'emptyRule':1},
      {**b,'controlId':A['controlId'],'dataType':36,'spliceType':1,'filterType':2,'value':'1','values':['1'],'dynamicSource':[],'emptyRule':0}],'configs':[],'moreType':0,'recordsNotFound':0,'moreSort':[],'queryCount':20,'resultType':0,'eventType':0})
    qid=r.get('data',r)['id']; print('query',qid)
    W.change({N:{'row':5,'col':0,'size':12,'advancedSetting':{'dynamicsrc':json.dumps({'id':qid,'sourceId':W.id},separators=(',',':')),'defaulttype':'2'}},'Members':{'desc':'The salespeople of this team. A person can be in one team only.'}},'filled from the members')
if not W.rules():
    c=dict(b,controlId=F['controlId'],dataType=29,spliceType=1,filterType=8,values=[],dynamicSource=[],emptyRule=0)
    W.save_rule(dict(name='Already in Other Teams shows when there are some',type=0,checkType=0,hintType=0,filters=[dict(b,controlId='',dataType=1,spliceType=2,filterType=0,values=[],dynamicSource=[],isGroup=True,groupFilters=[c],emptyRule=0)],ruleItems=[{'type':1,'isAll':False,'message':'','controls':[{'controlId':F['controlId'],'childControlIds':[]}]}]),'only when it says something')
f=newflow('CRM - A salesperson is in one sales team only','Somebody added to a sales team leaves the other teams they were a member of.','CRM-G2',dict(name='The members of a team changed',appId=W.id,triggerId='2',assignFieldIds=[M['controlId']],operateCondition=[[cond('',0,M['controlId'],'Members',26,'7',enum=1)]]))
try:
    n=f.add(f.st,MANY,'The new members leave their other teams',action='412',ws=W.id); t=(f.st,0)
    X=lambda ctrl,name,ty,cid,v=(),e=0: cond(n,13,ctrl,name,ty,cid,v,'412',e)
    f.set(n,{'appId':W.id,'appType':1,'actionId':'412','executeType':2,'filters':[{'spliceType':1,'conditions':[[X('rowid','Record ID',2,'2',[ref(*t,'rowid','Record ID')]),X(M['controlId'],'Members',26,'3',[ref(*t,M['controlId'],'Members')],1)]]}],
      'fields':[{'fieldId':M['controlId'],'type':26,'enumDefault':1,'addType':2,'nodeAppType':1,'nodeAppId':W.id,'nodeId':f.st,'sureNodeId':f.st,'nodeName':'The members of a team changed','nodeTypeId':0,'fieldValueId':M['controlId'],'fieldValueName':'Members','fieldValue':''}]})
    u=f.add(n,ACTION,'The warning is over',action='2',ws=W.id)
    f.set(u,{'appId':W.id,'appType':1,'actionId':'2','selectNodeId':f.st,'executeType':0,'fields':[{'fieldId':F['controlId'],'type':29,'enumDefault':2,'fieldValue':'','isClear':True}]})
    x=f.d(n); print(json.dumps([[(c['filedValue'],c['conditionId'],[v.get('controlName') for v in c['conditionValues']]) for c in g] for q in x['filters'] for g in q['conditions']]),[(y['fieldId'][-4:],y.get('addType'),y.get('fieldValueId')) for y in x['fields']]); print(f.check()); print(f.wid); open('r4_g2.id','w').write(f.wid)
except BaseException as e: print('ERR',repr(e),f.wid)
unlock(f.wid)
