import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
IDS=json.load(open('../nav/real/ids.json')); W=ws_id('Leads'); r=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':W,'getViews':True,'getTemplate':False,'appId':APP}); V={v['name']:v for v in (r.get('data',r))['views']}
O=ws_id('Orders'); r=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':O,'getViews':True,'getTemplate':False,'appId':APP}); VO=(r.get('data',r))['views']
def call(m,w,**k):
    try: r=s.api_call('Worksheet',m,{'worksheetId':w,'appId':APP,'pageIndex':1,'pageSize':50,'searchType':1,'status':1,'sortControls':[],'filterControls':[],'keyWords':'',**k}); return r.get('data',r) if isinstance(r,dict) else r
    except Exception as e: return 'ERR '+str(e)[:120]
st=[c for c in Sheet('Leads').controls if c['controlName'].strip()=='Expected Revenue'][0]; FC=[{'controlId':st['controlId'],'dataType':st['type'],'spliceType':1,'filterType':13,'dateRange':0,'dateRangeType':0,'value':'1000','values':[],'minValue':'','maxValue':'','dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[]}]
s.api_call('AppManagement','SetDebugRoles',{'appId':APP,'roleIds':[IDS['Salesperson - Personal Pipeline']]})
try:
    time.sleep(2); v=V['All Opportunities']['viewId']
    for lab,k in (('type 7',dict(viewId=v,getType=7)),('type 7 + filter',dict(viewId=v,getType=7,filterControls=FC)),('no type',dict(viewId=v)),('no type + filter',dict(viewId=v,filterControls=FC))):
        d=call('GetFilterRowsTotalNum',W,**k); print('total',lab,json.dumps(d)[:160])
    d=call('GetFilterRows',W,viewId=v,getType=7,filterControls=FC); l=d.get('data'); print('rows type 7 + filter',len(l),{a:b for a,b in d.items() if a!='data' and b not in(None,[],{})})
    d=call('GetFilterRows',W,viewId=v,getType=7,pageSize=10,pageIndex=8); print('type 7, page 8 of 10 a page:',len(d.get('data') or []))
    for x in VO[:3]: d=call('GetFilterRowsTotalNum',O,viewId=x['viewId']); e=call('GetFilterRows',O,viewId=x['viewId'],pageSize=1); print('Orders',x['name'],x['viewType'],'total',json.dumps(d)[:80],'| count of the plain answer',e.get('count') if isinstance(e,dict) else e)
finally: s.api_call('AppManagement','SetDebugRoles',{'appId':APP,'roleIds':[]}); a=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':False}); a=a.get('data',a); print('back as',a['permissionType'])
