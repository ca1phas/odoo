import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
T=ws_id('Tasks'); t=Sheet('Tasks','x','sales'); nm={c['controlName']:c['controlId'] for c in t.controls}
g=lambda v:','.join(x.get('name','') for x in json.loads(v)) if v and str(v).startswith('[') else v
def q(flt):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':T,'viewId':T,'pageIndex':1,'pageSize':50,'status':1,'filterControls':flt,'sortControls':[{'controlId':'ctime','isAsc':False}]}); r=r.get('data',r); return r.get('data') if isinstance(r,dict) else r
def show(rid):
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':T,'rowId':rid,'getType':1,'appId':APP}); d=d.get('data',d); y=json.loads(d['rowData'])
    print(rid,'|',y.get(nm['Title']),'| tmpl',y.get(nm['Is Template']),'| proj',g(y.get(nm['Project'])),'| cust',g(y.get(nm['Customer'])),'| SOL',g(y.get(nm['Sales Order Item'])),'| SO',g(y.get(nm['Sales Order'])),'| parent',g(y.get(nm['Parent Task'])),y.get('ctime') or '')
if len(sys.argv)>1 and sys.argv[1]=='new':
    for x in q([])[:int(sys.argv[2])]: show(x['rowid'])
else:
    for x in q([{'controlId':nm['Is Template'],'dataType':36,'spliceType':1,'filterType':2,'values':['1']}]): show(x['rowid'])
