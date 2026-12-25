from fixlib import *
w=Sheet('Stock Moves','WMS-B3','wms3'); U,P,D,Q='6b2a0c393c113f17705ed6fe','6b2df8b9bb0a1fd6d9c6bf3b','6ac322a60e590eb436fe2d92','6b2df8bbbb0a1fd6d9c6bf3f'; ws=w.id
def cnt(c,ft,dt): r=s.api_call('Worksheet','GetFilterRowsTotalNum',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'filterControls':[{'controlId':c,'dataType':dt,'spliceType':1,'filterType':ft,'values':[],'value':''}]}); return r.get('data',r) if isinstance(r,dict) else r
print('before: factor',cnt(P,8,30),'demand',cnt(Q,8,53))
w.change({P:{'strDefault':'10'}},'fill the old records, step 1'); time.sleep(4); w.change({P:{'strDefault':'00'}},'fill the old records, step 2')
for k in range(5):
    time.sleep(10); n=cnt(P,8,30); print('factor filled',n,'empty',cnt(P,7,30))
w.change({Q:{'dataSource':json.dumps({'type':'mdfunction','expression':f'IF(OR(ISBLANK(${U}$),ISBLANK(${P}$)),${D}$*1,${D}$*${U}$/${P}$)','status':1})}},'work it out on the old records too')
for k in range(5): time.sleep(8); print('demand filled',cnt(Q,8,53),'empty',cnt(Q,7,53))
