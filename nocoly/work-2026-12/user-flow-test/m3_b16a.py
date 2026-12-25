from fixlib import *
from fixlib import _ws,_wf,_fn
F=('MRP-B16','mrp2'); M=ws_id('Manufacturing Orders'); m=Sheet('Manufacturing Orders',*F)
DR,CO='4dfdd124-39de-4fa5-b94b-d7c1090db781','49a2402f-930c-4ab4-a601-ac0ef8e7f391'
if not [c for c in m.controls if c['controlName']=='Outdated BoM']:
    m.add([{'type':36,'controlName':'Outdated BoM','alias':'is_outdated_bom','attribute':0,'enumDefault':0,'size':6,'row':6,'col':1,'fieldPermission':'101','advancedSetting':{'showtype':'0'},
        'desc':'The bill of material was changed after this order took its components. Press Update BoM to take the change over.'}],'shows that the bill of the order has changed'); m.load()
c=m.c('Outdated BoM'); print(c['controlId'],c['row'],c['col'],c['fieldPermission'],c.get('desc'),c.get('hint'))
if c['row']!=6: m.change({'Outdated BoM':{'row':6,'col':1,'size':6}},'its place beside the reordering rule')
if not [r for r in m.rules() if r['name'].startswith('Outdated BoM')]:
    r=copy.deepcopy(m.rule('Lots Used shown')); print(json.dumps(r['filters'],ensure_ascii=False)[:500]); 
    for k in('ruleId','appTimeZone'): r.pop(k,None)
    b=dict(spliceType=1,dateRange=0,dateRangeType=0,value='',values=[],minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting={},isGroup=False,groupFilters=[],emptyRule=0)
    r['name']='Outdated BoM shown on an open order whose bill has changed'
    g=copy.deepcopy(r['filters'][0]); g['groupFilters']=[{**b,'controlId':c['controlId'],'dataType':36,'filterType':2,'value':'1','values':['1']},{**b,'controlId':m.c('State')['controlId'],'dataType':11,'filterType':2,'values':[DR,CO]}]; r['filters']=[g]
    r['ruleItems'][0]['controls']=[{'isCustom':False,'controlId':c['controlId'],'childControlIds':[],'permission':[],'type':'','value':''}]
    m.save_rule(r,'only when it matters')
if not any(b['name']=='Update BoM' for b in m.buttons()):
    old=m.buttons(); bk=m._backup('buttons',old); src=m.button('Plan'); print('plan filters',json.dumps(src.get('filters'))[:900]); d={k:v for k,v in m.button('Duplicate').items() if k not in('btnId','updateTime','updateAccountId','worksheetId','iconUrl')}
    leaf=lambda cid,t,vals,v='':{'controlId':cid,'dataType':t,'spliceType':1,'filterType':2,'dateRange':0,'dateRangeType':0,'value':v,'values':vals,'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}
    d.update(name='Update BoM',workflowId='',workflowType=1,isAllView=1,displayViews=[],showType=src.get('showType'),filters=[leaf(c['controlId'],36,['1'],'1'),leaf(m.c('State')['controlId'],11,[DR,CO])],
      desc='Takes the components of the bill of material as it is now. Quantities that were changed by hand on them are replaced; components added by hand stay.')
    print({k:v for k,v in d.items() if k in('icon','color','showType','clickType','confirmMsg','sureName')})
    r=_ws.save_button(s,M,d,app_id=APP); o={b['btnId']:b for b in old}; print('others changed',[b['name'] for b in m.buttons() if b['btnId'] in o and o[b['btnId']]!=b])
    change_log(kind='button',id=m.button('Update BoM')['btnId'],name='Manufacturing Orders: Update BoM',finding=F[0],lane=F[1],what='new button',before='',backup=bk)
b=m.button('Update BoM'); print(b['btnId'],b.get('workflowId'),b.get('icon'),b.get('showType'),json.dumps(b['filters'])[:700])
r=s.workflow_call('process/getTriggerProcessList',{'triggerId':b['btnId']},method='GET'); print(json.dumps(r)[:300])
