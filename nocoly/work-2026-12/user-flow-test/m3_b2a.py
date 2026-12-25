import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('BoM Lines','MRP-B2','mrp2'); I=lambda n:w.c(n)['controlId']; names=[c['controlName'] for c in w.controls]
BILL='6b200b777b41a95eb722be26'
if 'Bill is Active (Service)' not in names:
    src=copy.deepcopy(w.c('Bill Type (Service)')); f={k:src[k] for k in('type','size','fieldPermission','enumDefault','enumDefault2','attribute','dataSource','advancedSetting','strDefault') if k in src}
    f.update(controlName='Bill is Active (Service)',sourceControlId=BILL,row=9,col=0)
    g={'type':2,'controlName':'Needs the Product of the Bill (Service)','attribute':0,'enumDefault':2,'size':6,'row':9,'col':1,'fieldPermission':'011','advancedSetting':{'sorttype':'zh','analysislink':'1'}}
    w.add([f,g],'hidden helpers: does the component itself need the product of this bill'); w.load()
c=w.c('Needs the Product of the Bill (Service)')
def items():
    base=dict(dateRange=0,dateRangeType=0,value='',values=[],minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting={},isGroup=False,groupFilters=[],emptyRule=0,spliceType=1)
    dyn=lambda cid,src,er:{**base,'controlId':cid,'dataType':29,'filterType':24,'emptyRule':er,'dynamicSource':[{'rcid':'','cid':src,'staticValue':'','isAsync':False,'type':0}]}
    A=I("The bill's product");T=I('Product Template');V=I("The bill's variant");C=I('Component')
    both=[dyn(A,T,3),dyn(T,A,3),{**base,'controlId':I('Bill is Active (Service)'),'dataType':36,'filterType':2,'value':'1','values':['1']},dyn(C,V,1)]
    grp=lambda l:{**base,'spliceType':2,'filterType':0,'dataType':1,'controlId':'','isGroup':True,'groupFilters':l}
    return [grp(both+[{**base,'controlId':V,'dataType':29,'filterType':7}]),grp(both+[dyn(V,C,3)])]
if c['advancedSetting'].get('defaulttype')!='2':
    q=dict(id='',worksheetId=w.id,controlId=c['controlId'],controlType=2,sourceId=w.id,sourceType=1,items=items(),configs=[{'cid':c['controlId'],'subCid':I('Description'),'pid':''}],moreType=0,recordsNotFound=0,moreSort=[],queryCount=0,resultType=0,eventType=0)
    r=s.api_call('Worksheet','SaveQuery',q); r=r.get('data',r); print('query',r['id'],len(json.dumps(r.get('items'))))
    change_log(kind='query',id=r['id'],finding='MRP-B2',lane='mrp2',what='a line of an active bill of the component that takes the product of this bill')
    w.change({c['controlId']:{'advancedSetting':{'defsource':'','defaulttype':'2','dynamicsrc':json.dumps({'id':r['id'],'sourceId':w.id})}}},'looks for a bill of the component that needs this product')
if not [r for r in w.rules() if 'need each other' in r['name']]:
    r=copy.deepcopy(w.rule('A component is not the product')); 
    for k in('ruleId','appTimeZone'): r.pop(k,None)
    r['name']='Two bills do not need each other'
    lf=copy.deepcopy(r['filters'][0]['groupFilters'][1]); lf.update(controlId=c['controlId'],dataType=2,filterType=8)
    g=copy.deepcopy(r['filters'][0]); g['groupFilters']=[lf]; r['filters']=[g]
    r['ruleItems'][0]['message']="This component is itself made of the bill's product. The two bills of materials would need each other."
    w.save_rule(r,'a component whose own bill needs this product is refused')
