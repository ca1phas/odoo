from fixlib import *
L=Sheet('Leads','CRM-G6','crm'); i=lambda n: L.c(n)['controlId']; OLD='6ab37d04e43d174ab3cd8385'
st={o['value']:o['key'] for o in L.c('Status')['options']}
b=dict(dateRange=0,dateRangeType=0,value='',minValue='',maxValue='',isAsc=False,advancedSetting={})
G=[{**b,'controlId':i(n),'dataType':2,'spliceType':2,'filterType':2,'values':[],'dynamicSource':[{'rcid':'','cid':i(n),'staticValue':'','isAsync':False,'type':0}],'isGroup':False,'groupFilters':[],'emptyRule':3} for n in ('Compared Contact (Service)','Compared Email (Service)','Compared Phone (Service)')]
g0=dict(b,controlId='',dataType=1,spliceType=1,filterType=0,values=[],dynamicSource=[],isGroup=True,emptyRule=0)
S={**b,'controlId':i('Status'),'dataType':9,'spliceType':1,'filterType':51,'values':[st[k] for k in('Open','Won','Lost')],'dynamicSource':[],'isGroup':False,'groupFilters':[],'emptyRule':0}
r=s.api_call('Worksheet','SaveQuery',{'id':'','worksheetId':L.id,'controlId':OLD,'controlType':29,'sourceId':L.id,'sourceType':2,'items':[{**g0,'groupFilters':G},{**g0,'groupFilters':[S]}],'configs':[],'moreType':0,'recordsNotFound':0,'queryCount':20,'resultType':0,'eventType':0,'moreSort':[{'controlId':'ctime','isAsc':False}]})
r=r.get('data',r); print('query',r.get('id') if isinstance(r,dict) else r); qid=r['id']
L.change({OLD:{'controlName':'Similar Leads Already There','fieldPermission':'101','row':19,'desc':'Other opportunities with the same contact or company, phone number or email address.','advancedSetting':{'dynamicsrc':json.dumps({'id':qid,'sourceId':L.id},separators=(',',':')),'defaulttype':'2'}},
  'Similar Leads':{'fieldPermission':'100','row':31,'advancedSetting':{'showtype':'6'}}},'while a new opportunity is typed the first list is shown, on a saved one the live list in its own tab')
ru=L.rule('show child table'); ru['disabled']=False; gf=ru['filters'][0]['groupFilters']
if not any(x['controlId']=='ctime' for x in gf):
    x=copy.deepcopy(gf[0]); x.update(controlId='ctime',dataType=16,filterType=7,spliceType=1,dateRangeType=0); gf.append(x)
L.save_rule(ru,'the first list only while the opportunity is new')
print(json.dumps(L.rule('show child table')['filters'])[:900])
print([q['id'] for q in s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':L.id})['data']['queries']])
