from fixlib import *
L=Sheet('Leads','CRM-G6','crm'); i=lambda n: L.c(n)['controlId']
st={o['value']:o['key'] for o in L.c('Status')['options']}; print(st)
base=dict(dateRange=0,dateRangeType=0,value='',minValue='',maxValue='',isAsc=False,advancedSetting=None)
def dyn(cid,dt,ft,src,sp,er): return {**base,'controlId':cid,'dataType':dt,'spliceType':sp,'filterType':ft,'values':[],'dynamicSource':[{'rcid':'','cid':src,'staticValue':'','isAsync':False,'type':0}],'isGroup':False,'groupFilters':None,'emptyRule':er}
G=[dyn(i(n),53,2,i(n),2,3) for n in ('Compared Contact (Service)','Compared Email (Service)','Compared Phone (Service)')]
flt=[{**base,'controlId':None,'dataType':1,'spliceType':1,'filterType':0,'values':[],'dynamicSource':[],'isGroup':True,'groupFilters':G,'emptyRule':None},
 {**base,'controlId':None,'dataType':1,'spliceType':1,'filterType':0,'values':[],'dynamicSource':[],'isGroup':True,'groupFilters':[dyn('rowid',2,6,'rowid',1,1),
  {**base,'controlId':i('Status'),'dataType':9,'spliceType':1,'filterType':51,'values':[v for k,v in st.items() if k in('Open','Won','Lost')],'dynamicSource':[],'isGroup':False,'groupFilters':None,'emptyRule':None}],'emptyRule':None}]
old=i('Similar Leads')
w=[c for c in L.controls if c['type']==51]
if not w:
    L.change({old:{'controlName':'ZZ obsolete – Similar Leads','fieldPermission':'011','advancedSetting':{'dynamicsrc':'','defaulttype':''}}},'the old list is put away')
    r=L.rule('show child table'); r['disabled']=True; L.save_rule(r,'the old list is put away')
    d=L.add([dict(controlName='Similar Leads',type=51,alias='duplicate_lead_ids',enumDefault=2,enumDefault2=1,dataSource=L.id,strDefault='100',fieldPermission='101',size=12,row=31,col=0,required=False,desc='Other opportunities with the same contact or company, phone number or email address.',
      showControls=[i(n) for n in ('Opportunity','Contact','Email','Phone','Stage','Status','Salesperson','Expected Revenue')],
      advancedSetting={'searchrange':'1','sorts':json.dumps([{'controlId':'ctime','isAsc':False}]),'querytype':'0','showtype':'6','allowlink':'1','sorttype':'en','allowadd':'0','allowexport':'0','resultfilters':json.dumps(flt)})],'similar opportunities, always up to date, on both records')
    L.load()
L.change({'Similar Leads':{'row':31,'col':0,'size':12}},'its place')
c=L.c('Similar Leads'); print(c['controlId'],c['row'],c['advancedSetting'].get('showtype'),c['advancedSetting'].get('resultfilters')[:300])
