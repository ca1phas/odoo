import json,time,sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import record as R
w=Sheet('Contact Tags'); act=w.c('Active')['controlId']; name=w.c('Name')['controlId']
def mk(label,extra):
    r=R.create_record(s,w.id,[{'controlId':name,'type':2,'value':label}]+extra,app_id=APP,check_rules=False,fill_defaults=False); d=r.get('data',r) if isinstance(r,dict) else r
    return (d.get('rowid') or d.get('rowId') or str(r)[:300]) if isinstance(d,dict) else str(r)[:300]
def raw(rid):
    d=s.api_call('Worksheet','GetRowByID',{'worksheetId':w.id,'rowId':rid,'getType':1,'appId':APP}); d=d.get('data',d); r=d.get('rowData')
    r=json.loads(r) if isinstance(r,str) else r
    return repr(r.get(act)) if isinstance(r,dict) else [repr(c.get('value')) for c in d.get('receiveControls',[]) if c['controlId']==act]
a=mk('TEST mrpr raw A',[]); print('A',a,'at once:',raw(a)); b=mk('TEST mrpr raw B',[{'controlId':act,'type':36,'value':'0'}]); print('B',b,'at once:',raw(b))
time.sleep(12)
for x in (a,b):
    l=R.get_record_logs(s,w.id,x); l=l.get('data',l) if isinstance(l,dict) else l; l=l.get('logs') or l.get('list') or l if isinstance(l,dict) else l
    print(x,'now',raw(x)); 
    for e in l if isinstance(l,list) else []:
        t=json.dumps(e,ensure_ascii=False)
        for d in e.get('logData') or []:
            if d.get('id')==act or d.get('name')=='Active': print('   log Active', {k:d.get(k) for k in('oldValue','newValue','editType')})
