from fixlib import *
F='PRJ-B1'; L='sales2'
P=Sheet('Products',F,L)
base=json.loads(P.c('Project Template')['advancedSetting']['filters'])[0]
def fi(cid,dt,**k): return {**base,'controlId':cid,'dataType':dt,'value':'','values':[],'dynamicSource':[],**k}
fl=[fi('6b2acc8260452c88e555b7cf',36,value='1',values=['1']),fi('6b201cbbe65be97d24838926',29,filterType=24,dynamicSource=[{'rcid':'','cid':P.c('6b2b4041bb0a1fd6d9c2f759')['controlId'],'staticValue':'','isAsync':False,'type':0}])]
a=dict(P.c('Project Template')['advancedSetting'],filters=json.dumps(fl),bidirectional='0',allowdelete='0')
if not any(c['controlName']=='Task Template' for c in P.controls):
    P.add([{'controlName':'Task Template','type':29,'enumDefault':1,'dataSource':'6b201cbb7b41a95eb722c2a8','alias':'task_template_id','size':6,'strDefault':'000','fieldPermission':'111','sectionId':P.c('Project Template')['sectionId'],'showControls':['6b201cbbe65be97d24838925','6b201cbbe65be97d24838926'],'desc':'The new task is a copy of this template of the project: its description, tags, hours, people and sub-tasks.','advancedSetting':a}],'a service that makes a task names the template of that task'); P.load()
T=P.c('Task Template'); sec=P.c('Project Template')['sectionId']
ri=P.c('Re-Invoice Costs')
P.change({'Task Template':{'row':17,'col':0,'size':6,'sectionId':sec},'Re-Invoice Costs':{'row':17,'col':1,'size':6}},'its place beside its neighbours'); P.load(); T=P.c('Task Template')
print(T['controlId'],T['row'],T['col'],T['sectionId'][-6:],T['advancedSetting']['filters'][:900])
r=copy.deepcopy(next(x for x in P.rules() if x['ruleId']=='6b2b40f1bb0a1fd6d9c2faf4'))
if not any(x['name']=='The task template of a service that makes a task' for x in P.rules()):
    r.pop('ruleId'); r['name']='The task template of a service that makes a task'
    g=r['filters'][0]['groupFilters']; g.append({**copy.deepcopy(g[-1]),'controlId':'6b2b4041bb0a1fd6d9c2f759','dataType':29,'filterType':8,'values':[],'value':''})
    c0=r['ruleItems'][0]['controls'][0]; print(r['ruleItems'][0]['type'],len(r['filters']))
    r['ruleItems']=[{'type':1,'isAll':False,'message':'','controls':[{**c0,'controlId':T['controlId']}]}]
    P.save_rule(r,'Task Template shows with Create on Order Task and a project')
