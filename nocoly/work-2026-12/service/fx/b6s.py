import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/../service/fx'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def leaf(cid): return {'controlId':cid,'dataType':36,'spliceType':1,'filterType':6,'dateRange':0,'dateRangeType':0,'value':'0','values':['0'],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}
def grp(l): return {**leaf(''),'dataType':1,'filterType':0,'value':'','values':[],'isGroup':True,'groupFilters':l}
x=Sheet('Services','SVC-B6','service'); a=x.view('All'); old=copy.deepcopy(a)
a['name']='Services'; a['filters']=[grp([leaf('6b2df1d4bb0a1fd6d9c6bc93')])]
x.save_view(a,['name','filters'],'was All; visits of a vehicle that is put away are not listed')
if not [v for v in x.views() if v['name']=='All']:
    n={k:old[k] for k in ('sortCid','sortType','moreSort','displayControls','showControls','customDisplay','advancedSetting') if k in old}
    r=s.api_call('Worksheet','SaveWorksheetView',{**n,'appId':APP,'worksheetId':x.id,'viewId':'','viewType':0,'name':'All','filters':[],'editAttrs':['name','viewType','filters',*n],'editAdKeys':list(old['advancedSetting'])})
    d=r.get('data',r); print('new view',d.get('viewId'),d.get('name'))
    change_log(kind='new view',id=x.id,name='Services',finding='SVC-B6',lane='service',steps=['All'],what='list of all visits, also of vehicles that are put away, view '+str(d.get('viewId')))
for v in x.views(): print(v['name'],v['viewId'],v['viewType'],len(v['filters']),v.get('sortCid'),v['advancedSetting'])
