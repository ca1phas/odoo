import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def leaf(cid): return {'controlId':cid,'dataType':36,'spliceType':1,'filterType':6,'dateRange':0,'dateRangeType':0,'value':'0','values':['0'],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}
def grp(l): return {'controlId':'','dataType':1,'spliceType':1,'filterType':0,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':True,'groupFilters':l,'emptyRule':0}
C,S='6b2df1d23c113f1770641247','6b2df1d4bb0a1fd6d9c6bc93'
w=Sheet('Contracts','SVC-B6','service')
v=w.view('Contracts'); v['filters']=[grp([leaf(C)])]; w.save_view(v,['filters'],'contracts of a vehicle that is put away are not listed')
v=w.view('Expiring Soon'); g=copy.deepcopy(v['filters'][0]); g['groupFilters'].append(leaf(C)); v['filters']=[g]; w.save_view(v,['filters'],'contracts of a vehicle that is put away are not listed')
x=Sheet('Services','SVC-B6','service'); a=x.view('All'); print({k:a[k] for k in ('displayControls','showControls','customDisplay','viewType','rowHeight') if k in a})
