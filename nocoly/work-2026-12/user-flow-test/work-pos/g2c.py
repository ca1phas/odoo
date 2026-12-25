from fixlib import *
J=Sheet('Journals','POS-B2','pos'); c=J.c('Active POS Methods (Service)'); W=J.id
print({k:c.get(k) for k in('type','dataSource','sourceControlId','enumDefault','fieldPermission')},c['advancedSetting'].get('filters','')[:200])
def cond(cid,t,ft,vals=(),val=''): return {"controlId":cid,"dataType":t,"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":val,"values":list(vals),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}
nm=[x for x in J.controls if x.get('attribute')==1][0]['controlId']
for label,f in (('=0',cond(c['controlId'],6,2,['0'],'0')),('>0',cond(c['controlId'],6,13,['0'],'0')),('empty',cond(c['controlId'],6,7))):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'viewId':W,'pageIndex':1,'pageSize':200,'status':1,'getType':1,'filterControls':[f]}); r=r.get('data',r); r=r if isinstance(r,list) else r['data']; print(label,len(r),[(x[nm],x.get(c['controlId'])) for x in r][:9])
