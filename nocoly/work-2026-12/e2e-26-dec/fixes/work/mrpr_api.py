"""a record made without the form (no value for Active, no marker): does it get its defaults?   mrpr_api.py "<Worksheet>" …"""
import json,time,sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import record as R
def mk(ws,label,extra=None):
    w=Sheet(ws); t=[c for c in w.controls if c.get('attribute')==1][0]
    if t['type']!=2: t=[c for c in w.controls if c['type']==2 and c['fieldPermission'] in('111','') and c.get('required')][0]
    v={t['controlId']:label,**(extra or {})}; by={c['controlId']:c for c in w.controls}; by.update({c['controlName']:c for c in w.controls})
    r=R.create_record(s,w.id,[{'controlId':by[k]['controlId'],'type':by[k]['type'],'value':x} for k,x in v.items()],app_id=APP,check_rules=False,fill_defaults=False)
    d=r.get('data',r) if isinstance(r,dict) else r; return w,(d.get('rowid') or d.get('rowId')) if isinstance(d,dict) else str(d)[:200]
def read(w,rid,names):
    d=s.api_call('Worksheet','GetRowByID',{'worksheetId':w.id,'rowId':rid,'getType':1,'appId':APP}); d=d.get('data',d); v={c['controlId']:c.get('value') for c in d.get('receiveControls',[])}
    out={}
    for n in names:
        l=[c for c in w.controls if c['controlName']==n]
        if l: out[n]=str(v.get(l[0]['controlId']))[:60]
    return out
if __name__=='__main__':
    made=[]
    for a in sys.argv[1:]:
        ws,_,x=a.partition('|'); w,rid=mk(ws,'TEST mrpr no form',json.loads(x) if x else None); made.append((w,rid,ws)); print(ws,rid,'at once',read(w,rid,['Active','Made on the Form (Service)']))
    time.sleep(14)
    for w,rid,ws in made: print(ws,'after 14 s',read(w,rid,['Active','Made on the Form (Service)','Time Efficiency','OEE Target','Sequence','Color']))
