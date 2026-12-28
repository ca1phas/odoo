"""E2E-PRJ-B3: a task of a project template can wait for, or stand under, another task of the same template.   python3 fixes/work/crmr_picker.py show | save"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('Tasks','E2E-PRJ-B3','crmr'); I={c['controlName']:c['controlId'] for c in w.controls}
def one(cid,dt,ft,values=(),spl=1,dyn=None,er=0): return {'controlId':cid,'dataType':dt,'spliceType':spl,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':(values[0] if values and dyn is None else ''),'values':list(values),'minValue':None,'maxValue':None,'isAsc':False,'dynamicSource':[{'rcid':'','cid':dyn,'staticValue':'','isAsync':False,'type':0}] if dyn else [],'advancedSetting':None,'isGroup':False,'groupFilters':None,'emptyRule':er}
def group(fs): return {'controlId':'','dataType':1,'spliceType':1,'filterType':0,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':None,'maxValue':None,'isAsc':False,'dynamicSource':[],'advancedSetting':None,'isGroup':True,'groupFilters':fs,'emptyRule':0}
P,TPL,PT,MT=I['Project'],I['Is Template'],I['Project is a template (Service)'],I['Main task is a template (Service)']
view=[v for v in w.views() if v['name']=='All Tasks'][0]; see=copy.deepcopy([g for g in view['filters'] if any(x['controlId']==I['Project visibility (Service)'] for x in g.get('groupFilters') or [])][0])       # who may see the task: as in the view
own=dict(one(P,29,24,(),2,dyn=P,er=1))
def new(old):
    keep=[x for x in json.loads(old) if not x.get('isGroup')]; assert [x['controlId'] for x in keep]==[I['Archived'],P,'rowid'],keep
    a=keep+[one(TPL,36,6,['1']),one(MT,36,6,['1'])]; g=copy.deepcopy(see); g['spliceType']=1
    return json.dumps([group([dict(x,spliceType=1) for x in a]),group([one(PT,36,6,['1'],2),own]),g],ensure_ascii=False)
print('groups', [len(x['groupFilters']) for x in json.loads(new(w.c('Blocked By')['advancedSetting']['filters']))], 'see', [(x['dataType'],x['filterType'],x['spliceType'],str(x.get('values'))[:60]) for x in see['groupFilters']])
if sys.argv[1:]==['save']:
    def ch(c): c['advancedSetting']={**c['advancedSetting'],'filters':new(c['advancedSetting']['filters'])}; c['viewId']=''
    w.change({w.c('Blocked By')['controlId']:ch,w.c('Parent Task')['controlId']:ch},'Blocked By and Parent Task of a task in a project template offer the tasks of the same template; other tasks are offered as before')
    for n in ('Blocked By','Parent Task'): c=w.c(n); print(n,'view',repr(c.get('viewId')),'groups',[len(x.get('groupFilters') or []) for x in json.loads(c['advancedSetting']['filters'])])
