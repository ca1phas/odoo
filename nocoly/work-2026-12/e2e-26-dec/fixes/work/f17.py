"""read an invoice (or order) with its lines: header totals against the lines.   python3 f17.py <ws> <rowId> …"""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
INV='6aa90facf363582dd37a62f7'; LINES='6aaa2b50e54d2a34fa4e0221'
_C={}
def ctr(ws):
    if ws not in _C:
        r=s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':ws,'getRelationSearch':False,'resultType':3}); _C[ws]=(r.get('data') or r).get('controls') or []
    return _C[ws]
def cid(ws,name): return next((c['controlId'] for c in ctr(ws) if c['controlName']==name),name)
def val(c,v):
    if v in (None,''): return ''
    if c['type'] in (9,10,11): 
        try: ks=json.loads(v)
        except Exception: ks=[v]
        o={x['key']:x['value'] for x in c.get('options') or []}; return ','.join(o.get(k,str(k)) for k in ks)
    if c['type'] in (29,34,26,27):
        try: return ','.join(str(x.get('name') or x.get('fullname') or '')[:40] for x in json.loads(v))
        except Exception: return str(v)[:40]
    return str(v)
def rows(ws,flt=(),n=100,sort=''):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'pageSize':n,'pageIndex':1,'status':1,'getType':1,'searchType':1,'keyWords':'','filterControls':list(flt),'isGetWorksheet':False}); d=r.get('data') or r; return d.get('data') if isinstance(d,dict) else d
def one(ws,row):
    r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'appId':APP,'rowId':row,'getType':1}); d=r.get('data') or r; x=d.get('rowData') or d; return json.loads(x) if isinstance(x,str) else x
def show(ws,row,names):
    x=one(ws,row); by={c['controlName']:c for c in reversed(ctr(ws))}; return {n:val(by[n],x.get(by[n]['controlId'])) if n in by else x.get(n) for n in names}
def rel(ws,row,field):
    c=next(c for c in ctr(ws) if c['controlName']==field and c['type'] in (29,34,51))
    r=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':ws,'appId':APP,'rowId':row,'controlId':c['controlId'],'pageIndex':1,'pageSize':200,'getWorksheet':False}); d=r.get('data') or r; return d.get('data') if isinstance(d,dict) else d
