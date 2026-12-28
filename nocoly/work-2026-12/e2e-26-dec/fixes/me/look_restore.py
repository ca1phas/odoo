"""Read-only: the history of the fields that my check did not find back to the old value."""
import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); from fixlib import *
B='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/'; import importlib.util as iu; sp=iu.spec_from_file_location('b34lib',B+'lib.py'); L=iu.module_from_spec(sp); sp.loader.exec_module(L); sys.path.insert(0,B)
sp=iu.spec_from_file_location('b34log',B+'log.py'); 
import json,re
LI=json.load(open(B+'harm_full.json')); OR=json.load(open(B+'harm_orders.json'))
def full(ws,r):
    out=[]
    for p in range(1,8):
        d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws,'rowId':r,'pageIndex':p,'pageSize':100,'objectType':2}); d=d.get('data',d); l=d.get('logs') or []; out+=l
        if len(l)<100: break
    E=[]
    for g in out:
        c=g.get('operatContent') or g; who=re.sub('<[^>]+>','',(g.get('opeartorInfo') or {}).get('fullname',''))
        for e in c.get('logData') or []: E.append((c.get('createTime') or '',who[:40],e.get('name'),str(e.get('oldText') or e.get('oldValue') or '')[:44],str(e.get('newText') or e.get('newValue') or '')[:44]))
    return sorted(E,key=lambda x:x[0])
def now_(ws,r,names):
    C=L.CT[ws] if hasattr(L,'CT') else None; w=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':ws,'getTemplate':True}); w=w.get('data',w); T=[c for c in w['template']['controls'] if c['controlName'] in names]
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':r,'appId':APP,'getType':1}); d=d.get('data',d); d=d.get('rowData') or d; d=json.loads(d) if isinstance(d,str) else d; return {c['controlName']:str(d.get(c['controlId']))[:46] for c in T}
for k in ('673227b9','f4bac5ac','43efd21c'):
    r=next(x for x in LI if x.startswith(k)); print('\n== line',k,now_(L.LINES,r,{'Quantity','Unit Price','Discount','Subtotal','Printed Discount','Printed Amount','Tax Amount'}))
    for e in full(L.LINES,r):
        if e[2] in('Discount','Subtotal','Printed Discount','Printed Amount','Unit Price','Quantity'): print('  ',e[0][5:19],e[1],'|',e[2],e[3],'->',e[4])
for k in ('0165a224','0afdbe0e','476a02f3','98e1a658'):
    r=next(x for x in OR if x.startswith(k)); print('\n== order',k,now_(L.ORDERS,r,{'Tax','Untaxed Amount','Total','Printed tax amounts','Printed tax lines','Status'}))
    for e in full(L.ORDERS,r):
        if e[2] in('Printed tax amounts','Printed sections','Tax','Untaxed Amount'): print('  ',e[0][5:19],e[1],'|',e[2],e[3],'->',e[4])
