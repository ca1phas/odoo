exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
from fixlib import _canon
O=optkeys('Work Orders','Status'); w=Sheet('Work Orders','MRPB-G1','mrp'); PS,PE='6b2e2ee73c113f1770644892','6b2e2ee73c113f1770644893'
openf=[{'controlId':WF['status'],'dataType':11,'spliceType':1,'filterType':52,'dateRange':0,'dateRangeType':0,'value':'','values':[O['Finished'],O['Cancelled']],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}]
cols=[WF['name'],WF['status'],WF['mo'],'6b2b8868ee32e0febcf28289',WF['wc'],WF['qty'],PS,PE,WF['exp'],WF['real']]
def make(name,vt,attrs,ad):
    if any(v['name']==name for v in w.views()): v=w.view(name); print('there',v['viewId'])
    else:
        r=s.api_call('Worksheet','SaveWorksheetView',{'viewId':'','appId':APP,'worksheetId':w.id,'viewType':vt,'name':name,'displayControls':[],'sortType':0,'coverType':0,'controls':[],'filters':[],'sortCid':'','showControlName':True}); v=w.view(name); print('new',name,v['viewId']); change_log(kind='view',id=w.id,name=w.name,finding='MRPB-G1',lane='mrp',steps=[name],what='new view',before='')
    v.update(attrs); v['advancedSetting']={**(v.get('advancedSetting') or {}),**ad}; v['editAdKeys']=list(ad); w.save_view(v,list(attrs)+['advancedSetting'],name)
    n=w.view(name); print({k:n.get(k) for k in('viewId','viewType','navGroup','sortCid','moreSort')},[(f['filterType'],len(f['values'])) for f in n['filters']],{k:n['advancedSetting'].get(k) for k in ad})
make('Open Work Orders',0,{'filters':openf,'showControls':cols,'displayControls':cols,'customDisplay':True,'moreSort':[{'controlId':PS,'isAsc':True},{'controlId':WF['mo'],'isAsc':True},{'controlId':WF['seq'],'isAsc':True}],'navGroup':[{'controlId':WF['wc'],'isAsc':True,'viewId':'','filterType':24}]},{'navshow':'1','navempty':'1','navfilters':'[]','customdisplay':'1','customShowControls':json.dumps(cols)})
make('Planning',4,{'filters':openf},{'calendarcids':json.dumps([{'begin':PS,'end':PE}]),'begindate':PS,'enddate':PE,'colorid':WF['status'],'colortype':'0'})
