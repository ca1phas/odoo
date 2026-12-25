import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Unbuild Orders','MRP-B10','mrp2'); UOM=ws_id('Units & Packagings'); I=lambda n:w.c(n)['controlId']; names=[c['controlName'] for c in w.controls]
if 'Unit of the Order (Service)' not in names:
    src=copy.deepcopy(w.c("Product's unit"))
    f={k:src[k] for k in ('type','size','fieldPermission','enumDefault','enumDefault2','attribute') if k in src}
    f.update(controlName='Unit of the Order (Service)',dataSource=UOM,row=9,col=0,size=6,showControls=[],advancedSetting={k:v for k,v in src['advancedSetting'].items() if k not in('defsource','dynamicsrc','defaulttype','filters','custom_event')})
    f['advancedSetting']['defsource']=w.c('Unit')['advancedSetting']['defsource']
    w.add([f],'the unit of the manufacturing order'); w.load()
if 'Unit to Use (Service)' not in names:
    a,b=I('Unit of the Order (Service)'),I("Product's unit")
    g={'type':53,'controlName':'Unit to Use (Service)','attribute':0,'enumDefault':0,'enumDefault2':2,'size':6,'row':9,'col':1,'fieldPermission':'011','strDefault':'','sourceControlId':'','advancedSetting':{'sorttype':'en'},
       'dataSource':json.dumps({'type':'mdfunction','expression':f'IF(ISBLANK(${a}$),${b}$,${a}$)','status':1})}
    w.add([g],'name of the unit: the order\'s, else the product\'s'); w.load()
u=w.c('Unit')
if u['advancedSetting'].get('defaulttype')!='2':
    base=dict(dateRange=0,dateRangeType=0,value='',values=[],minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting={},isGroup=False,groupFilters=[],emptyRule=0,spliceType=1)
    nm=[c for c in Sheet('Units & Packagings').controls if c['controlName']=='Unit Name'][0]['controlId']
    q=dict(id='',worksheetId=w.id,controlId=u['controlId'],controlType=29,sourceId=UOM,sourceType=1,items=[{**base,'controlId':nm,'dataType':2,'filterType':2,'emptyRule':3,'dynamicSource':[{'rcid':'','cid':I('Unit to Use (Service)'),'staticValue':'','isAsync':False,'type':0}]}],
        configs=[],moreType=0,recordsNotFound=0,moreSort=[{**base,'spliceType':0,'filterType':0,'controlId':'ctime','dataType':16,'isAsc':True}],queryCount=1,resultType=0,eventType=0)
    r=s.api_call('Worksheet','SaveQuery',q); r=r.get('data',r); print('query',r['id']); change_log(kind='query',id=r['id'],finding='MRP-B10',lane='mrp2',what='the unit by its name')
    w.change({'Unit':{'advancedSetting':{'defsource':'','defaulttype':'2','dynamicsrc':json.dumps({'id':r['id'],'sourceId':UOM})}},"Product's unit":{'advancedSetting':{'custom_event':''}}},'the unit of the order, else of the product')
