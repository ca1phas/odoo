import sys, json
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s
MOVES='6ac3228d6f62fbbb4fe6e613'; LINES='6ab0c740e43d174ab37535b2'; ORDERS='6ab09897e43d174ab3752d7b'; TRANS='6ac303825e337edf2bf1b7b4'
def rows(ws, filters, size=200, sort=None):
    out=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':'6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','pageIndex':p,'pageSize':size,'status':1,'filterControls':filters,'sortControls':sort or [],'notGetTotal':True})
        r=r.get('data',r) if isinstance(r.get('data'),(dict,list)) else r
        d=r if isinstance(r,list) else r.get('data') or []
        out+=d
        if len(d)<size: return out
        p+=1
def rel(cid, rid): return {'controlId':cid,'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[rid]}
def ids(v):
    try: return [x.get('sid') for x in json.loads(v or '[]')]
    except Exception: return []
def logs(ws,rid,n=50):
    d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws,'rowId':rid,'pageIndex':1,'pageSize':n,'objectType':2}); d=d.get('data',d)
    return d.get('logs') or []
def fields(ws):
    d=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':ws,'getTemplate':True}); d=d.get('data',d); return {c['controlId']:c for c in d['template']['controls']}
