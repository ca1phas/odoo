"""lg.py <worksheet> <rowid> [from 'MM-DD HH:MM' or HH:MM] [n]   the change log of a record, short, oldest first (read-only)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/mrpy')
from rec import *
def lines(ws,rid,pages=3):
    out=[]
    for p in range(1,pages+1):
        r=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws_id(ws),'rowId':rid,'pageIndex':p,'pageSize':50,'objectType':2}); r=r.get('data',r); l=(r.get('logs') if isinstance(r,dict) else r) or []
        for x in l:
            c=x.get('operatContent') or {}; ex=' '.join(str(q) for q in c.get('extendParams') or [])
            who=(x.get('opeartorInfo') or {}).get('fullname') or ''; m=re.search(r"workflowedit/(\w+)/\d/(\w+)'[^>]*>([^<]*)<",who); who=(m.group(3)+' #'+m.group(2)[-6:]) if m else who
            wf=re.findall(r'(?:wfname|workflowName|wfid|processId|requestType|triggerWorkflow|user_self|btn[a-zA-Z]*):[^ ]*',ex)
            out.append((c.get('createTime') or x.get('createTime'), c.get('requestType') if c.get('requestType') is not None else x.get('requestType'), who, [(q.get('name'),str(q.get('oldText') or q.get('oldValue') or '')[:46],str(q.get('newText') or q.get('newValue') or '')[:60]) for q in c.get('logData') or []], ex[:160]))
        if len(l)<50: break
    return sorted(out,key=lambda q:str(q[0]))
if __name__=='__main__':
    t0=sys.argv[3] if len(sys.argv)>3 else ''; n=int(sys.argv[4]) if len(sys.argv)>4 else 60
    for t,rt,who,d,ex in [x for x in lines(sys.argv[1],sys.argv[2]) if str(x[0])[5:16]>=t0 or not t0][:n]:
        print(str(t)[5:19],rt,who[:78],'|',' ; '.join(f'{a}: {b!r} -> {c!r}' for a,b,c in d)[:420],'|',ex[:0])
