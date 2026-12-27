"""read-only: transfers that read Waiting Another Operation, with the marks of their open operations"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
SM=ws_id('Stock Moves')
def q(ws,fc,n=100):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'pageSize':n,'pageIndex':1,'keyWords':'','filterControls':fc,'sortControls':[]}); r=r.get('data',r); return r if isinstance(r,list) else r.get('data') or []
for t in q(TR,[{'controlId':T_STATUS,'dataType':11,'spliceType':1,'filterType':2,'values':['80fb3e6b-7f0a-49cb-b451-43160eead301']}]):
    m=q(SM,[{'controlId':'6ac327555e337edf2bf1bf5c','dataType':29,'spliceType':1,'filterType':24,'values':[t['rowid']]}]); print(t.get(T_REF),t.get(T_SRC),[(x.get('6b2538fe60452c88e5531195'),{o['key']:o['value'] for o in next(c for c in meta(SM) if c['controlId']=='6ac322a60e590eb436fe2d95')['options']}.get((json.loads(x.get('6ac322a60e590eb436fe2d95') or '[""]') or [''])[0])) for x in m])
