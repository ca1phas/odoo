import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
from five import cell
w=Sheet('Invoice Lines','MASTER-B23','master'); F='6b2e1f9abb0a1fd6d9c6dcc1'
if w.c(F)['row']==9999: w.change({F:{'row':28,'col':0,'size':6}},'its place among the hidden helper fields')
V='My Invoice Lines'
if V not in [v['name'] for v in w.views()]:
    main=w.view('Invoice Lines'); inv=Sheet('Invoices','MASTER-B23','master').view('My Invoices')['filters']
    f1=copy.deepcopy(inv[0]); f1['controlId']=F; f2=copy.deepcopy(inv[1]); f2['controlId']='6ab2cb9ae54d2a34faaa9b98'
    b=w._backup('view',main); nv={k:copy.deepcopy(main[k]) for k in('viewType','displayControls','showControls','sortCid','sortType','moreSort','controls','controlsSorts','advancedSetting','coverCid','coverType','rowHeight') if k in main}
    lock(w.id,'MASTER-B23','master')
    try:
        r=s.api_call('Worksheet','SaveWorksheetView',{**nv,'viewId':'','name':V,'appId':APP,'worksheetId':w.id,'filters':[f1,f2]})
        change_log(kind='view',id=w.id,name='Invoice Lines',finding='MASTER-B23',lane='master',steps=[V],what='new list: the lines of the customer invoices whose salesperson is the user',backup=b)
    finally: unlock(w.id)
v=w.view(V); print(v['viewId'],[(f['controlId'],f['dataType'],f['filterType'],f['values']) for f in v['filters']],[x['name'] for x in w.views()])
def cnt(view,filt=None):
    r=s.api_call('Worksheet','GetFilterRowsTotalNum',{'worksheetId':w.id,'viewId':view,'appId':APP,'searchType':1,'filterControls':filt or [],'status':1}); return r if not isinstance(r,dict) else r.get('data',r)
print('lines all',cnt(w.id),'my lines',cnt(v['viewId']),'with salesperson',cnt(w.id,[{'controlId':F,'dataType':26,'spliceType':1,'filterType':8,'values':[],'value':''}]))
i=ws_id('Invoices'); 
