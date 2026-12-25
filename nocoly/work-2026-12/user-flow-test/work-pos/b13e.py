import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Payments','POS-B13','pos'); NAME='Unpaid Orders'
lock(w.id,'POS-B13','pos')
try:
    if NAME not in [v['name'] for v in w.views()]:
        a=w.view('All'); G=lambda **k: {"controlId":"","dataType":1,"spliceType":1,"filterType":0,"dateRange":0,"dateRangeType":0,"value":"","values":[],"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0,**k}
        new={'viewId':'','name':NAME,'viewType':0,'appId':APP,'worksheetId':w.id,'sortCid':'ctime','sortType':1,'moreSort':a['moreSort'],'displayControls':a['displayControls'],'customDisplay':a['customDisplay'],'advancedSetting':a['advancedSetting'],
          'filters':[G(isGroup=True,groupFilters=[G(controlId='6b1110bb6833155b66a35bd9',dataType=11,filterType=2,values=['b73e3f4d-9bc6-4012-8061-3d36df953cff'])])]}
        s.api_call('Worksheet','SaveWorksheetView',new)
        change_log(kind='view',id=w.id,name='POS Payments',finding='POS-B13',lane='pos',what='new view Unpaid Orders (Order Status is New)',before='none')
    v=w.view(NAME); print(v['viewId'],json.dumps(v['filters'])[:600],v['advancedSetting'])
finally: unlock(w.id)
