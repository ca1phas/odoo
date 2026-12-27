"""read-only: python3 fixes/work/salesr_log.py <worksheet> <row id> [n] [word]   the record's change log, oldest first: time, who, field: old > new"""
import sys, json, re; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
ws,row=sys.argv[1],sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 30; word=(sys.argv[4] if len(sys.argv)>4 else '').lower()
r=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws_id(ws),'rowId':row,'pageIndex':1,'pageSize':n,'objectType':2}); r=r.get('data',r)
L=r.get('logs') or []
def names(v):
    v=str(v if v is not None else '')
    if v.startswith('['):
        try:
            j=json.loads(v); return ','.join(str((x.get('name') or x.get('sourcevalue') or x.get('sid') or x.get('value') or '')[:60]) if isinstance(x,dict) else str(x)[:40] for x in j)
        except Exception: pass
    return v[:70].replace('\n',' ')
for l in reversed(L):
    subs=l.get('child') or [l]
    for c in subs:
        o=c.get('operatContent') or {}; t=o.get('createTime') or c.get('createTime') or l.get('createTime'); who=(o.get('createAccountInfo') or {}).get('fullname') or c.get('accountName') or l.get('accountName')
        ed=o.get('logData') or o.get('extendParams') or []
        out=[]
        for e in ed if isinstance(ed,list) else []:
            if not isinstance(e,dict): continue
            a,b=names(e.get('oldValue')),names(e.get('newValue')); nm=e.get('name') or e.get('controlName') or e.get('id')
            if word and word not in str(nm).lower(): continue
            out.append(f"{nm}: {a!r} > {b!r}")
        if out or not word: print(t,who,'|',o.get('triggerName') or o.get('requestType') or '','|','; '.join(out)[:900])
