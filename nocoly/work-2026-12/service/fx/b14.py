from fixlib import *
from fixlib import _ws,_fn,_wf
import sys
F='PRJ-B14'; LN='service'; W=Sheet('Analytic Lines',F,LN); al=W.id
BO,PR,TO,EA,TU='6b2b297a60452c88e55605c3','6b201dbae65be97d248389b1','6b203c467b41a95eb722cc4b','6b2daf24ee32e0febcf4d691','6b201dbae65be97d248389b3'
me='{"id":"user-self","name":"Current user","avatar":null}'
def c(cid,t,ft,sp=1,vals=()): return {"controlId":cid,"dataType":t,"spliceType":sp,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":"","values":list(vals),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}
def g(*x): return {**c('',1,0),"isGroup":True,"groupFilters":list(x)}
lock(al,F,LN)
try:
    views=W.views(); by={v['name']:v for v in views}
    if 'Not Billed' not in by:
        t=by['Timesheets']; h=by['Hours to Bill']
        nv={'viewId':'','name':'Not Billed','viewType':0,'appId':APP,'worksheetId':al,'filters':[c(BO,29,7)],'showControls':h['showControls'],'controlsSorts':h.get('controlsSorts') or [],'displayControls':[],'controls':[],'sortCid':h['sortCid'],'sortType':h['sortType'],'moreSort':h['moreSort'],'customDisplay':True,'showControlName':True,'rowHeight':0,'advancedSetting':h['advancedSetting'],'coverCid':'','coverType':0,'childType':0,'viewControl':'','viewControls':[],'fastFilters':[],'navGroup':[]}
        r=s.api_call('Worksheet','SaveWorksheetView',nv); print('view',str(r)[:200])
        by={v['name']:v for v in W.views()}
    nb=by['Not Billed']; print('view id',nb['viewId'],[x['filterType'] for x in nb['filters']], len(nb['showControls']))
    change_log(kind='view',id=al,name=W.name,finding=F,lane=LN,steps=['Not Billed'],what='new view: every line without an invoice',before='')
    b=[x for x in W.buttons() if x['name']=='Delete Hours']
    if not b:
        d={"btnId":"","name":"Delete Hours","worksheetId":al,"btnType":0,"showType":2,"filters":[g(c(BO,29,7),c(PR,29,8),c(TO,29,7)),g(c(EA,26,2,2,[me]),c(TU,26,2,2,[me]))],
        "isAllView":0,"displayViews":[by['Timesheets']['viewId'],by['My Timesheets']['viewId']],"clickType":1,"confirmMsg":"Delete these hours? They are not billed yet.","sureName":"Delete Hours","cancelName":"Cancel","writeObject":0,"writeType":0,"relationControl":"","addRelationControlId":"","workflowType":1,"workflowId":"","writeControls":[],"color":"#F52222","icon":"","desc":"Deletes your own hours. Hours that are on an invoice cannot be deleted.","advancedSetting":{"remarkrequired":"1","remarkname":"Reason","tiptext":"Done","detailviews":"[]","listviews":"[]"},"enableConfirm":True,"verifyPwd":False,"isBatch":False,"appId":APP}
        r=_ws.save_button(s,al,d,app_id=APP); print('button',str(r)[:200])
        b=[x for x in W.buttons() if x['name']=='Delete Hours']
    bid=b[0]['btnId']; print('btn',bid,b[0]['displayViews'],len(b[0]['filters']))
    p=_ws.get_process_by_trigger_id(s,al,bid); p=p if isinstance(p,list) else p.get('data',p); pid=p[0]['id']; print('wf',pid, wf_info(pid))
    change_log(kind='button',id=bid,name='Delete Hours',finding=F,lane=LN,what='new button on Analytic Lines; workflow '+pid,before='')
finally: unlock(al)
