"""lane C helpers (read-only): from lc import *"""
from fixlib import *
import fixlib
from fixlib import _fn, _wf, _clean, _ws
def nodes(w):
    raw=_fn.get_nodes(s,w); return [r for r in _fn.summarize_flow_nodes(raw,w)['nodes'] if not r.get('detached')]
def det(w,nid,t):
    for k in range(4):
        try:
            d=_fn.get_node_detail(s,w,nid,t); return _clean(d.get('data',d))
        except Exception as e: err=e; time.sleep(.5*(k+1))
    raise err
def fld(ws):
    return {c['controlId']:c['controlName'] for c in Sheet(ws).controls}
def rows(ws, page=200):
    """all records of a worksheet, no view's filter, keyed by field id"""
    wid=ws_id(ws); out=[]; i=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':wid,'viewId':wid,'pageSize':page,'pageIndex':i,'status':1,'getType':1,'appId':APP,'notGetTotal':False,'filterControls':[],'fastFilters':[],'sortControls':[],'keyWords':''})
        d=r.get('data',r) if isinstance(r,dict) else r
        l=d if isinstance(d,list) else (d.get('data') or [])
        out+=l
        if len(l)<page: return out
        i+=1
fn, wf, clean, wsm = _fn, _wf, _clean, _ws
def J(v):
    try: return json.loads(v) if isinstance(v,str) and v[:1] in '[{' else v
    except Exception: return v
def who(v):
    v=J(v)
    if isinstance(v,list): return ', '.join(who(x) for x in v)
    if isinstance(v,dict): return v.get('fullname') or v.get('fullName') or v.get('accountId') or ''
    return str(v or '')
def rel(v):
    v=J(v)
    return [(x.get('sid'),x.get('name')) for x in v if isinstance(x,dict)] if isinstance(v,list) else []
def row(ws, rid):
    """one record with hidden fields too"""
    for k in range(5):
        try:
            d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws_id(ws),'rowId':rid,'getType':1,'appId':APP,'getTemplate':False}); d=d.get('data',d)
            return json.loads(d.get('rowData') or '{}')
        except Exception as e: err=e; time.sleep(.6*(k+1))
    raise err
def full(ws, ids=None):
    ids=ids or [r['rowid'] for r in rows(ws)]
    with cf.ThreadPoolExecutor(8) as ex: return list(ex.map(lambda i: row(ws,i), ids))
def flows(ws=None):
    r=wf.get_process_list(s, APP, page_size=5000)['data']
    return [w for w in r if not ws or w.get('appId')==ws_id(ws)]
def cfg(w): return wf.get_process_config(s,w)
def run_steps(rid):
    """the steps one run went through"""
    from hap_cli.core import instance as I
    d=I.get_history_detail(s,rid); d=d.get('data',d) if isinstance(d,dict) and 'data' in d else d
    return d
def reclog(ws, rid, n=40, since=''):
    """the record's own log, oldest first: time, who, [(field, before, after)]"""
    d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws_id(ws),'rowId':rid,'pageIndex':1,'pageSize':n,'objectType':2}); d=d.get('data',d); out=[]
    def v(x):
        x=re.sub(r'\s+',' ',x or ''); m=re.findall(r'\\"name\\":\\"(.*?)\\"',x); return m if m else ('[]' if '"rows": "[]"' in x else x[-70:])
    for l in reversed(d.get('logs') or []):
        c=l['operatContent']
        if c['createTime']>=since: out.append((c['createTime'],re.sub('<[^>]+>','',l['opeartorInfo']['fullname'])[:60],[(x['name'],v(x['oldValue']),v(x['newValue'])) for x in c['logData']]))
    return out
