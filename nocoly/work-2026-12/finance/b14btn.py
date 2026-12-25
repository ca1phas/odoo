import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _ws,_fn,_wf
W=Sheet('Analytic Distributions','FIN-B14','finance'); ad=W.id
INV='6b2930ad4c38d63d3e7e45e5'; ST='6b2e2fac4c38d63d3e83fcb4'; DR='0979d4bb-c722-4fa4-9591-1bfb0fb04d05'
def c(cid,t,ft,sp=1,vals=()): return {"controlId":cid,"dataType":t,"spliceType":sp,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":"","values":list(vals),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}
def g(sp,*x): return {**c('',1,0,sp),"isGroup":True,"groupFilters":list(x)}
lock(ad,'FIN-B14','finance')
try:
    if not [x for x in W.buttons() if x['name']=='Remove Share']:
        W._backup('buttons',W.buttons())
        d={"btnId":"","name":"Remove Share","worksheetId":ad,"btnType":0,"showType":2,"filters":[g(2,c(INV,29,7)),g(2,c(ST,11,2,1,[DR]))],"isAllView":1,"displayViews":[],"clickType":1,"confirmMsg":"Remove this share from the line?","sureName":"Remove Share","cancelName":"Cancel","writeObject":0,"writeType":0,"relationControl":"","addRelationControlId":"","workflowType":1,"workflowId":"","writeControls":[],"color":"#F52222","icon":"","desc":"Takes this share off the line. A share of a posted or cancelled document cannot be removed.","advancedSetting":{"remarkrequired":"1","remarkname":"Reason","tiptext":"Done","detailviews":"[]","listviews":"[]"},"enableConfirm":True,"verifyPwd":False,"isBatch":False,"appId":APP}
        print(str(_ws.save_button(s,ad,d,app_id=APP))[:200])
    b=W.button('Remove Share'); print(b['btnId'],json.dumps([[ (y['controlId'],y['dataType'],y['filterType'],y['values'],y['spliceType']) for y in x['groupFilters']] for x in b['filters']]),b['isAllView'])
    p=_ws.get_process_by_trigger_id(s,ad,b['btnId']); p=p if isinstance(p,list) else p.get('data',p); P=p[0]['id']; print('wf',P)
    nodes=lambda:_fn.summarize_flow_nodes(_fn.get_nodes(s,P),P)['nodes']
    T=[n for n in nodes() if n['type']==0][0]['id']
    if not [n for n in nodes() if n['type']==1]: _fn.add_node(s,P,1,T,name='Is its document open?',app_id='')
    ns=nodes(); yes,no=[n for n in ns if n['type']==2][:2]; br=[n for n in ns if n['type']==1][0]
    base={"nodeId":T,"nodeName":"Button Trigger","nodeType":0,"appType":8,"actionId":"","sourceType":0}
    cond=[[{**base,"filedId":INV,"filedValue":"Invoice","filedTypeId":29,"enumDefault":1,"conditionId":"32","value":None,"conditionValues":[]}],
          [{**base,"filedId":ST,"filedValue":"Invoice Status (Service)","filedTypeId":11,"enumDefault":0,"conditionId":"1","value":None,"conditionValues":[{"nodeId":"","nodeName":"","controlId":"","controlName":"","value":{"key":DR,"value":"Draft"}}]}]]
    _fn.save_node(s,P,yes['id'],2,{'operateCondition':cond},name='Yes: an order or a draft'); _fn.update_node_name(s,P,yes['id'],'Yes: an order or a draft'); _fn.update_node_name(s,P,no['id'],'No: posted or cancelled'); _fn.update_node_name(s,P,br['id'],'Is its document open?')
    if not [n for n in ns if n['type']==6]: _fn.add_node(s,P,6,yes['id'],name='Remove the share',action_id='3',app_id=ad)
    a=[n for n in nodes() if n['type']==6][0]
    _fn.save_node(s,P,a['id'],6,{'appId':ad,'appType':8,'selectNodeId':T,'actionId':'3'},name='Remove the share')
    for n in nodes(): print(n['name'],n['type'],n['id'],n.get('nextId'))
    print(json.dumps([[ (x['filedValue'],x['filedTypeId'],x['conditionId'],[v['value'] for v in x['conditionValues']]) for x in y] for y in _fn.get_node_detail(s,P,yes['id'],2)['conditions']])); d=_fn.get_node_detail(s,P,a['id'],6); print(d['actionId'],d['selectNodeId']==T,d['appId']==ad)
    print(_wf.publish(s,P,True)); i=wf_info(P); print({k:i[k] for k in i if k!='raw'})
    change_log(kind='button',id=b['btnId'],name='Remove Share',finding='FIN-B14',lane='finance',what='new button on Analytic Distributions; workflow '+P,before='')
    change_log(kind='workflow',id=P,name='Remove Share',finding='FIN-B14',lane='finance',what='new workflow of the button Remove Share: deletes the share when it has no invoice or its invoice is a draft',before='',after=i.get('version'))
finally: unlock(ad)
