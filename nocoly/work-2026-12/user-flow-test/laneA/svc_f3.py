from fixlib import *
P=Sheet('Repair Parts','SVC-G11','service'); R=Sheet('Repair Orders','SVC-G11','service'); p0,r0=len(P.controls),len(R.controls)
P.change({'Availability':{'row':3,'col':1,'size':6,'desc':'Whether this part is reserved for the repair. Filled while the repair is confirmed or under repair.'}},'its place on the form')
av=P.c('Availability')['controlId']; pa=R.c('Parts Availability')['controlId']
def table(c):
    if av not in c['showControls']: c['showControls']=c['showControls'][:4]+[av]+c['showControls'][4:]
    w=json.loads(c['advancedSetting'].get('widths') or '{}'); w[av]=200; c['advancedSetting']['widths']=json.dumps(w,separators=(',',':'))
R.change({'Parts Availability':{'row':8,'col':1,'size':6},'Parts Level (Service)':{'row':13,'col':1,'size':6},'Parts':table},'the availability beside the transfers and as a column of the parts')
P.load(); R.load(); print(p0,len(P.controls),r0,len(R.controls),R.c('Parts')['showControls'])
if not any(r['name']=='Parts Availability shows while there are parts to wait for' for r in R.rules()):
    b=dict(dateRange=0,dateRangeType=0,value='',minValue='',maxValue='',isAsc=False,advancedSetting={},isGroup=False,groupFilters=[])
    c=dict(b,controlId=pa,dataType=53,spliceType=1,filterType=8,values=[],dynamicSource=[],emptyRule=0)
    R.save_rule(dict(name='Parts Availability shows while there are parts to wait for',type=0,checkType=0,hintType=0,filters=[dict(b,controlId='',dataType=1,spliceType=2,filterType=0,values=[],dynamicSource=[],isGroup=True,groupFilters=[c],emptyRule=0)],ruleItems=[{'type':1,'isAll':False,'message':'','controls':[{'controlId':pa,'childControlIds':[]}]}]),'only while it says something')
v=R.view('Repair Orders'); ids=v['showControls']; print(ids)
if pa not in ids:
    v['showControls']=ids[:-1]+[pa]+ids[-1:]; R.save_view(v,['showControls'],'the column Parts Availability')
v=R.view('By Status'); 
if pa not in v['displayControls']: v['displayControls']=v['displayControls']+[pa]; R.save_view(v,['displayControls'],'Parts Availability on the card')
