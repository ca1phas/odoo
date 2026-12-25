from fixlib import *
from fixlib import _ws,_rel_ids,_sig
from hap_cli.core.app_creator.fields import rollup_control
M=Sheet('POS Payment Methods','POS-B2','pos'); J=Sheet('Journals','POS-B2','pos'); fw=M.c('Journal'); REV=fw['sourceControlId']; NAME='POS Payment Methods (Service)'
if not any(c['controlId']==REV for c in J.controls):
    lock(J.id,'POS-B2','pos')
    try:
        J.load(); b=J._backup('fields',J.controls); before={c['controlId']:_sig(c) for c in J.controls}
        new={'controlId':REV,'controlName':NAME,'type':29,'attribute':0,'row':9999,'col':0,'size':12,'enumDefault':2,'dataSource':M.id,'sourceControlId':fw['controlId'],'sourceControlType':6,'fieldPermission':'011','showControls':[M.c('Method Name')['controlId'],M.c('Payment Type')['controlId']],'advancedSetting':{'showtype':'2','bidirectional':'1','allowlink':'1','searchrange':'0'},'alias':'pos_payment_method_ids'}
        r=_ws.save_controls(s,J.id,_rel_ids(copy.deepcopy(J.controls))+[new],version=J.version); print(str(r)[:150] if not isinstance(r,dict) or r.get('code') not in(None,1) else 'saved')
        J.load(); after={c['controlId']:_sig(c) for c in J.controls}
        print('differ',[(J.c(i)['controlName'] if i in after else 'GONE '+i) for i in set(before)|set(after) if before.get(i)!=after.get(i)])
        change_log(kind='new fields',id=J.id,name='Journals',finding='POS-B2',lane='pos',steps=[NAME],what='the payment methods that use a journal (hidden)',backup=b)
    finally: unlock(J.id)
M.load(); print('forward',{k:M.c('Journal').get(k) for k in('sourceControlId','sourceControlType','enumDefault')}, 'filter kept', bool(M.c('Journal')['advancedSetting'].get('filters')))
act=M.c('Active'); cnt='Active POS Methods (Service)'
if not any(c['controlName']==cnt for c in J.controls):
    f=[{"controlId":act['controlId'],"dataType":36,"spliceType":1,"filterType":2,"dateRange":0,"dateRangeType":0,"value":"1","values":["1"],"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}]
    c=rollup_control(cnt,via_control_id=REV,source_control_id=M.c('Method Name')['controlId'],aggregate='count',filters=f); c['fieldPermission']='011'; c['dot']=0
    J.add([c],'counts the active till payment methods of a journal (hidden)')
W=J.id; cid=J.c(cnt)['controlId']; time.sleep(6)
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'viewId':W,'pageIndex':1,'pageSize':200,'status':1,'getType':1}); r=r.get('data',r); r=r if isinstance(r,list) else r['data']
nm=[c for c in J.controls if c.get('attribute')==1][0]['controlId']
for x in r: print(x[nm],x.get(cid),x.get(REV) if not isinstance(x.get(REV),str) else x.get(REV)[:20])
