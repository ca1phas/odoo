from fixlib import *
import uuid
T=Sheet('Transfers'); js=T.c('Product Availability')['advancedSetting']['custom_js']
def new(js):
    for a,b in [("function ProductAvailability({ formData, env }) {\n  // Are the goods of this transfer there, and if not, when do they arrive? (Odoo: Product Availability)",
                 "function MissingParts({ formData, env }) {\n  // Which parts of this repair are missing, and when do they arrive? The same work as Transfers › Product Availability, for the parts transfer of the repair: change both together."),
                ("  const id = val('rowid'), planned = val('scheduled');",
                 "  const linked = (env.transfer && formData[env.transfer] || {}).value, id = one(typeof linked === 'string' ? linked : JSON.stringify(linked || [])).sid || '', planned = val('scheduled');")]:
        if js.count(a)!=1: raise Stop(f'{js.count(a)} places: {a[:60]}')
        js=js.replace(a,b)
    return js
code=new(js); open('laneA/missing-parts.jsx','w').write(code); print(len(js),len(code))
if 'write' in sys.argv:
    R=Sheet('Repair Orders','SVC-G11','service'); n0=len(R.controls); g=lambda n:R.c(n)['controlId']; N='Missing Parts'
    ref=json.dumps([{'cid':g('Parts Transfer'),'name':'transfer'},{'cid':g('Status'),'name':'state'},{'cid':g('Scheduled Date'),'name':'scheduled'},{'cid':'utime','name':'changed'}])
    adv={'customtype':'2','height':'62','hidetitle':'0','custom_js':code,'reference':ref,'sorttype':'zh','freeid':str(uuid.uuid4())}
    if not any(c['controlName']==N for c in R.controls):
        R.add([dict(controlName=N,type=54,alias='x_missing_parts',fieldPermission='100',size=12,row=9,col=0,required=False,desc='Which parts are missing, how many, and when they are expected.',advancedSetting=adv)],'which parts are missing and when they are expected')
    R.load(); print(n0,len(R.controls),g(N))
    move=lambda r:{'row':r}
    R.change({N:{'row':9,'col':0,'size':12},'Repair Description':move(10),'Parts':move(11),'Services':move(12),'Internal Notes':move(13),'Requested action':move(14),'Parts Level (Service)':move(14)},'the missing parts under the transfers; what stood below moves one row down')
    if not any(r['name']=='Missing Parts shows while a part is missing' for r in R.rules()):
        b=dict(dateRange=0,dateRangeType=0,value='',minValue='',maxValue='',isAsc=False,advancedSetting={},isGroup=False,groupFilters=[])
        c=dict(b,controlId=g('Parts Availability'),dataType=53,spliceType=1,filterType=2,value='Not available',values=['Not available'],dynamicSource=[],emptyRule=0)
        R.save_rule(dict(name='Missing Parts shows while a part is missing',type=0,checkType=0,hintType=0,filters=[dict(b,controlId='',dataType=1,spliceType=2,filterType=0,values=[],dynamicSource=[],isGroup=True,groupFilters=[c],emptyRule=0)],ruleItems=[{'type':1,'isAll':False,'message':'','controls':[{'controlId':g(N),'childControlIds':[]}]}]),'only while a part is missing')
    R.load(); print(len(R.controls),[(c['controlName'],c['row'],c['col'],c['size']) for c in sorted(R.controls,key=lambda c:(c['row'],c['col'])) if 7<=c['row']<20])
