import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/mrpy')
from rec import *
def cnt(ws,n,ft):
    k=cid(ws,n); c=[x for x in ctrls(ws) if x['controlId']==k][0]; w=ws_id(ws)
    d={'worksheetId':w,'viewId':w,'appId':APP,'pageIndex':1,'pageSize':1,'status':1,'sortControls':[],'searchType':1,'keyWords':'','filterControls':[{'controlId':k,'dataType':c['type'],'spliceType':1,'filterType':ft,'values':[],'dynamicSource':[]}]}
    r=s.api_call('Worksheet','GetFilterRowsTotalNum',d); return r.get('data') if isinstance(r,dict) else r
for ws,n in (('Combo Items','Key of the choice'),('Price Rules','Pricelist key'),('Price Rules','Category path'),('Reconciliation Lines','Proposed record'),('Currency Rates','Currency code'),('Departments','Complete Name'),('Contacts','Name')):
    try: print(ws,'|',n,'| empty',cnt(ws,n,7),'| filled',cnt(ws,n,8))
    except Exception as e: print(ws,n,repr(e)[:100])
