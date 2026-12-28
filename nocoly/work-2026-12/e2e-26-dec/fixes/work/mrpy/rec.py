"""read-only helpers: rows by a filter, a record, its log"""
import sys, json, re, html
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s, ws_id, APP
_c={}
def ctrls(ws):
    w=ws_id(ws)
    if w not in _c:
        r=s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':w,'getRelationSearch':True,'resultType':3}); _c[w]=r.get('data',r)['controls']
    return _c[w]
def cid(ws,n):
    l=[c for c in ctrls(ws) if c['controlName']==n or c['controlId']==n]
    return l[0]['controlId'] if l else None
def rows(ws,word='',n=50,filters=None,sort=None):
    w=ws_id(ws); d={'worksheetId':w,'viewId':w,'appId':APP,'pageIndex':1,'pageSize':n,'status':1,'sortControls':sort or [],'notGetTotal':True,'searchType':1,'keyWords':word,'filterControls':filters or []}
    r=s.api_call('Worksheet','GetFilterRows',d); r=r.get('data',r)
    return r.get('data') if isinstance(r,dict) else r
def named(ws,row):
    o={}
    for c in ctrls(ws):
        v=row.get(c['controlId'])
        if v in (None,'','[]'): continue
        if c['type'] in (9,10,11):
            m={x['key']:x['value'] for x in c.get('options') or []}
            try: v=','.join(m.get(k,k) for k in json.loads(v))
            except Exception: pass
        elif c['type'] in (29,34,26,30) and isinstance(v,str) and v.startswith('['):
            try: v=' + '.join(str(x.get('name') or x.get('fullname') or x)[:80] for x in json.loads(v)) 
            except Exception: pass
        o[c['controlName']]=v
    return o
def get(ws,rid):
    r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws_id(ws),'rowId':rid,'getType':1}); r=r.get('data',r); return r
def log(ws,rid,n=60):
    r=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws_id(ws),'rowId':rid,'pageIndex':1,'pageSize':n,'objectType':2}); r=r.get('data',r); return r
