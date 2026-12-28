"""Read-only: how many runs of each workflow started in a time window (all pages), with their results and how long they took.
   runs.py "2026-12-28 09:24" "2026-12-28 09:46" [--ws "Order Lines,Orders"] [--wf id,id] [--min 5] [--out file]"""
import sys, json, time, argparse, collections, datetime, concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from hap_cli.core.session import Session
from hap_cli.core.instance import _history_moment as moment
ap=argparse.ArgumentParser(); ap.add_argument('since'); ap.add_argument('until'); ap.add_argument('--ws',default=''); ap.add_argument('--wf',default=''); ap.add_argument('--min',type=int,default=1); ap.add_argument('--out',default=''); ap.add_argument('--pages',type=int,default=12); ap.add_argument('--raw',action='store_true')
a=ap.parse_args(); s=Session.load('nocoly')
W=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/snap/wfindex.json')); by={w['id']:w for w in W}
sel=[w for w in W if w['on']]
if a.ws: sel=[w for w in sel if w['ws'] in a.ws.split(',')]
if a.wf: sel=[by.get(i) or dict(id=i,name='(new) '+i,ws='?') for i in a.wf.split(',')]
def page(w,p):
    d={'pageIndex':p,'pageSize':50,'processId':w['id'],'startDate':moment(a.since),'endDate':moment(a.until)}
    for k in range(4):
        try:
            r=s.workflow_call('instance/getHistoryList',d,method='GET'); return r if isinstance(r,list) else (r.get('data') or r.get('list') or [])
        except Exception as e: err=e; time.sleep(.7*(k+1))
    print('COULD NOT READ',w['name'],repr(err)[:150]); return []
def one(w):
    o=[]; seen=set()
    for p in range(1,a.pages+1):
        q=page(w,p); r=[x for x in q if x['id'] not in seen]; o+=r; seen|={x['id'] for x in r}
        if len(q)<50: break
    return w,o
with cf.ThreadPoolExecutor(12) as ex: res=list(ex.map(one,sel))
if a.raw: print(json.dumps(next(o[0] for w,o in res if o),ensure_ascii=False)[:3000]); sys.exit()
if a.out: json.dump([dict(id=w['id'],name=w['name'],ws=w['ws'],runs=o) for w,o in res if o],open(a.out,'w'),ensure_ascii=False)
tot=0
for w,o in sorted(res,key=lambda t:-len(t[1])):
    tot+=len(o)
    if len(o)<a.min: continue
    st=collections.Counter({1:'running',2:'done',3:'stopped',4:'failed',5:'waiting'}.get(x.get('status'),str(x.get('status'))) for x in o); t=sorted(x['createDate'] for x in o)
    print(f"{len(o):5} {t[0][11:19]}-{t[-1][11:19]} {w['ws']} › {w['name'][:86]} {w['id']} {dict(st)}")
print('--',len(sel),'workflows,',tot,'runs')
