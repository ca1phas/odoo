"""what the platform's Copy (row menu) carries over:  python3 fixes/work/financer_copy.py <worksheet> <row id> [seconds to wait]   copies the record with the call the menu uses and compares both"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
ws,row=sys.argv[1],sys.argv[2]; W=ws_id(ws); wait=int(sys.argv[3]) if len(sys.argv)>3 else 25; w=Sheet(ws)
def show(c,v):
    if v in (None,'','[]'): return ''
    if c['type'] in (9,10,11) :
        try: m={o['key']:o['value'] for o in c.get('options') or []}; return ','.join(m.get(k,k) for k in json.loads(v))
        except Exception: return str(v)
    if str(v).startswith('[{'):
        try: return ','.join(str(x.get('name') or x.get('fullname') or x.get('sid') or '')[:30] for x in json.loads(v))
        except Exception: return str(v)[:40]
    return str(v)[:60]
def read(i):
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W,'rowId':i,'getType':1,'appId':APP}); d=d.get('data',d); r=json.loads(d['rowData']); return {c['controlName']:show(c,r.get(c['controlId'])) for c in w.controls if c['type'] not in (22,52,49,51)}
vid=[v for v in w.views()][0]['viewId']
r=s.api_call('Worksheet','CopyRow',{'worksheetId':W,'viewId':vid,'rowIds':[row],'appId':APP}); d=r.get('data',r); new=(d[0].get('rowid') if isinstance(d,list) else (d.get('rowid') if isinstance(d,dict) else None)) if d else None
say('answer',json.dumps(r,ensure_ascii=False)[:160] if not new else '','new record',new)
if new:
    time.sleep(wait); a,b=read(row),read(new)
    say('SAME  :','; '.join(f'{k}={v}' for k,v in b.items() if v and a[k]==v)[:1500]); say('OTHER :','; '.join(f'{k}: {a[k]} -> {b[k]}' for k in b if a[k]!=b[k])[:1500])
