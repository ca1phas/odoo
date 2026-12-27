"""read-only: every change of a record, with what was taken off or added in relation fields   python3 f17_log.py <worksheet> <row> [n]"""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
ws,row=sys.argv[1],sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 60; word=sys.argv[4] if len(sys.argv)>4 else ''
r=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws_id(ws),'rowId':row,'pageIndex':1,'pageSize':n,'objectType':2}); r=r.get('data',r)
def nm(v):
    v=str(v if v is not None else '')
    if v.startswith('['):
        try: return ','.join((str(x.get('name') or x.get('sid') or x.get('value') or '')[:28]+'~'+str(x.get('sid') or '')[:4]) if isinstance(x,dict) else str(x)[:30] for x in json.loads(v))
        except Exception: pass
    return v[:60].replace('\n',' ')
for l in reversed(r.get('logs') or []):
    for c in l.get('child') or [l]:
        o=c.get('operatContent') or {}; t=o.get('createTime') or c.get('createTime') or l.get('createTime'); who=(o.get('createAccountInfo') or {}).get('fullname') or c.get('accountName') or l.get('accountName') or ''
        ed=o.get('logData') or o.get('extendParams') or []
        out=[f"{e.get('name') or e.get('controlName') or e.get('id')}: {nm(e.get('oldValue'))} > {nm(e.get('newValue'))}"+(f" [edit {e.get('editType')}]" if e.get('editType') else '') for e in ed if isinstance(e,dict)]
        if word and not any(word.lower() in x.lower() for x in out): continue
        print(t,who[:18],o.get('type') or c.get('operationType') or '','|',' ; '.join(out)[:620])
