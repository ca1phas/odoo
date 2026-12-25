from fixlib import *
def cond(c,ft,vals=(),val=''): return {"controlId":c['controlId'],"dataType":c['type'],"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":3,"value":val,"values":list(vals),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}
def srt(c,asc): return [{"controlId":c['controlId'],"dataType":c['type'],"spliceType":0,"filterType":0,"dateRange":0,"dateRangeType":0,"value":"","values":[],"minValue":"","maxValue":"","isAsc":asc,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}]
S=Sheet('Sessions','POS-B22','pos'); st=S.c('Status'); k={o['value']:o['key'] for o in st['options']}; c=lambda n:S.c(n)['controlId']
def do(W,view,filters,cols,sort=None,group=None,what=''):
    v=W.view(view); v['filters']=filters; ids=[W.c(n)['controlId'] for n in cols]; v['showControls']=ids
    v['advancedSetting']={**(v.get('advancedSetting') or {}),'customdisplay':'1','customShowControls':json.dumps(ids)}; v['editAdKeys']=['customdisplay','customShowControls']; at=['filters','showControls','advancedSetting']
    if group: v['advancedSetting'].update({'groupsetting':json.dumps([{"controlId":W.c(group)['controlId'],"isAsc":True,"viewId":"","filterType":2}]),'groupsorts':'','groupcustom':'','groupfilters':'[]','groupopen':'','groupshow':'1'}); v['editAdKeys']+=['groupsetting','groupsorts','groupcustom','groupfilters','groupopen','groupshow']
    if sort: v['moreSort']=srt(W.c(sort),False); v['sortCid']=W.c(sort)['controlId']; v['sortType']=1; at+=['moreSort','sortCid','sortType']
    W.save_view(v,at,what)
do(S,'Active Sessions',[cond(st,6,[k['Closed & Posted']])],['Session ID','POS Configuration','Opened By','Status','Opening Date','Orders Count','Total Sales','Opening Cash Counted','Expected Cash in Drawer'],'Opening Date',what='only sessions that are not closed')
do(S,'Session Reconciliation',[cond(st,2,[k['Closing Control'],k['Closed & Posted']])],['Session ID','POS Configuration','Opened By','Status','Closing Date','Opening Cash Counted','Cash Payments Received','Cash In','Cash Out','Expected Cash in Drawer','Closing Cash Counted','Closing Difference','Bank Payments Received','Difference Accepted By','Closing Notes'],'Closing Date',what='sessions being closed or closed, with expected, counted and difference beside each other')
O=Sheet('POS Orders','POS-B22','pos')
do(O,'Cashier Orders',[],['Order Reference','Session','Cashier','Customer','Order Date','Total','Amount Paid','Change / Return','Balance Due','Status'],'Order Date','Cashier','the orders in groups by cashier, with a Cashier column')
P=Sheet('POS System','POS-B3','pos')
P.change({'Terminal Name':{'required':True},'POS Configuration':{'required':True}},'a terminal needs a name and a shop')
PG=Sheet('POS System','POS-B21','pos')
