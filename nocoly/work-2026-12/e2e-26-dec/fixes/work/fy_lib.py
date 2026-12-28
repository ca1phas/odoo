"""lane financey: own TEST records over the API (add, press, read). Used by the race scripts of 28 December."""
import sys,json,time,datetime,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import workflow as wfm, instance as ins
INV='6aa90facf363582dd37a62f7'; PAY='6ab64ff1e43d174ab36df730'; LINES='6aaa2b50e54d2a34fa4e0221'; EXP='6b20b4bb050e3b2a11d0f8e8'; CON='6aa8a3b34a22ad87b728c4fe'
_C={}
def tries(f,*a,n=5,**k):
    for i in range(n):
        try: return f(*a,**k)
        except Exception as e: err=e; time.sleep(1+i)
    raise err
def ctr(ws):
    if ws not in _C:
        r=tries(s.api_call,'Worksheet','GetWorksheetControls',{'worksheetId':ws,'getRelationSearch':False,'resultType':3}); _C[ws]=(r.get('data') or r).get('controls') or []
    return _C[ws]
def ct(ws,name): return next(c for c in ctr(ws) if c['controlName']==name or c['controlId']==name)
def key(c,v): return next(o['key'] for o in c['options'] if o['value']==v)
def enc(c,v):
    if v is None: return ''
    if c['type'] in (9,10,11): return json.dumps([key(c,v)])
    if c['type'] in (29,34): return json.dumps([{'sid':x} for x in ([v] if isinstance(v,str) else v)])
    return str(v)
def fields(ws,vals): return [{'controlId':c['controlId'],'type':c['type'],'value':enc(c,v),'controlName':c['controlName'],'dot':c.get('dot',0)} for c,v in ((ct(ws,n),v) for n,v in vals.items())]
def add(ws,vals):
    r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':ws,'appId':APP,'projectId':'','receiveControls':fields(ws,vals),'triggerWorkflow':True}); d=r.get('data') or r; d=d.get('data') if isinstance(d,dict) and isinstance(d.get('data'),dict) else d
    if not (d or {}).get('rowid'): raise Stop('not made: '+json.dumps(r,ensure_ascii=False)[:300])
    return d['rowid']
def upd(ws,row,vals): return s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':ws,'appId':APP,'rowId':row,'newOldControl':fields(ws,vals),'triggerWorkflow':True})
def one(ws,row):
    r=tries(s.api_call,'Worksheet','GetRowDetail',{'worksheetId':ws,'appId':APP,'rowId':row,'getType':1}); d=r.get('data') or r; x=d.get('rowData') or d; return json.loads(x) if isinstance(x,str) else x
def val(ws,name,x):
    c=ct(ws,name); v=x.get(c['controlId'])
    if v in (None,''): return ''
    if c['type'] in (9,10,11):
        try: ks=json.loads(v)
        except Exception: ks=[v]
        o={y['key']:y['value'] for y in c.get('options') or []}; return ','.join(o.get(k,str(k)) for k in ks)
    if c['type'] in (29,34):
        try: return ','.join(str(y.get('name') or '')[:60] for y in json.loads(v))
        except Exception: return str(v)[:40]
    return str(v)
def sids(ws,name,x):
    v=x.get(ct(ws,name)['controlId'])
    try: return [y['sid'] for y in json.loads(v)] if v and str(v).startswith('[') else []
    except Exception: return []
def rows(ws,flt=(),n=100,sort=None):
    r=tries(s.api_call,'Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'pageSize':n,'pageIndex':1,'status':1,'getType':7,'searchType':1,'keyWords':'','filterControls':list(flt),'sortControls':sort or [],'isGetWorksheet':False}); d=r.get('data') if isinstance(r.get('data'),dict) else r; return d.get('data') or []
def linked(ws,name,row): c=ct(ws,name); return rows(ws,[{'controlId':c['controlId'],'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[row]}],100)
_B={}
def btn(ws,name):
    if ws not in _B:
        r=tries(s.api_call,'Worksheet','GetWorksheetBtns',{'worksheetId':ws,'appId':APP,'viewId':'','rowId':''}); _B[ws]={b['name']:b['btnId'] for b in (r if isinstance(r,list) else r.get('data') or []) if isinstance(b,dict)}
    return _B[ws][name]
def press(ws,name,row): return wfm.start_process(s,ws,btn(ws,name),sources=[row])
def hms(): return now().strftime('%H:%M:%S')
WANT={'Cancel':('Draft',),'Confirm':('Draft',),'Reset to Draft':('Paid','Canceled','Rejected'),'Mark as Sent':('Paid',),'Reject':('Paid',)}
def pw(name,p,secs=60):
    """press a button of a payment as a person does: when the status is the one that shows it; again when HAP still says no"""
    t=time.time(); err=None
    while time.time()-t<secs:
        if val(PAY,'Status',one(PAY,p)) in WANT[name]:
            try: return press(PAY,name,p)
            except Exception as e:
                err=e
                if '不满足条件' not in str(e): raise
        time.sleep(.7)
    raise err or Stop(f'{name}: the status never was {WANT[name]}')
