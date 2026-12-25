import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/../service/fx')
from b6r import *
def q(n,conds):
    fc=[{'controlId':P[n][1],'dataType':dt,'spliceType':sp,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':v,'values':[v] if v!='' else [],'isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[]} for dt,ft,v,sp in conds]
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id(n),'viewId':ws_id(n),'appId':APP,'pageSize':200,'pageIndex':1,'status':1,'filterControls':fc,'sortControls':[],'keyWords':'','isGetWorksheet':False}); d=r.get('data',r); d=d.get('data') if isinstance(d,dict) else d
    return [(x['rowid'][:4],x.get(P[n][1])) for x in d or []]
v=[r for r in s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id('Vehicles'),'viewId':ws_id('Vehicles'),'appId':APP,'pageSize':200,'pageIndex':1,'status':1,'filterControls':[],'sortControls':[],'keyWords':'','isGetWorksheet':False})['data']]
print('inactive cars',[(r['rowid'][:8],r['6b2039606833155b66a64be1'][-20:],r['6b2039606833155b66a64bfd']) for r in v if str(r['6b2039606833155b66a64bfd'])!='1'],'of',len(v))
for t in [(36,2,'1'),(36,6,'1'),(36,2,'0'),(36,6,'0'),(36,7,''),(30,2,'1')]:
    l=q('Contracts',[(*t,1)]); print(t,len(l),[x for x in l if x[1]][:4])
