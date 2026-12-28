"""Puts the 1,000 lines back exactly as they were before 28 Dec 11:11:28, without starting workflows.   restore.py plan | write | check"""
import sys; mode=sys.argv[1]; sys.argv=['x','none']
from log import *; import collections
B='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/'; R=json.load(open(B+'harm_full.json'))
NUM={'Computed price','Unit Price','Discount'}; TXT={'Position token','Reprice token','Priced token','Priced list (Service)','Priced key','Discount seen (Service)','Price rule','Combo run'}
def num(v):
    v=str(v or '').strip()
    if v=='': return ''
    x=round(float(v),6); return ('%f'%x).rstrip('0').rstrip('.')
plan={}
for r,o in R.items():
    first={}
    for e in o:
        if e[2] in NUM|TXT and e[2] not in first: first[e[2]]=(e[7],num(e[5]) if e[2] in NUM else e[5])
    plan[r]=first
def now_of(rid):
    for k in range(4):
        try: d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':LINES,'rowId':rid,'appId':APP,'getType':1}); d=d.get('data',d); d=d.get('rowData') or d; return json.loads(d) if isinstance(d,str) else d
        except Exception: time.sleep(1)
def same(n,a,b):
    if n in NUM: 
        if str(a or '')=='' or str(b or '')=='': return str(a or '')==str(b or '')
        return abs(float(a)-float(b))<.0051
    return str(a or '')==str(b or '')
def diff(r):
    d=now_of(r); return r,{n:(i,v,d.get(i)) for n,(i,v) in plan[r].items() if not same(n,d.get(i),v)}
with cf.ThreadPoolExecutor(10) as ex: D={r:x for r,x in ex.map(diff,plan) if x}
c=collections.Counter(n for x in D.values() for n in x); print('lines to put back',len(D),dict(c)); print('examples',[(r[:8],{n:(v[2],'->',v[1]) for n,v in x.items() if n in ('Unit Price','Discount','Reprice token','Priced list (Service)')}) for r,x in list(D.items())[:3]])
if mode=='write':
    err=[]
    def put(t):
        r,x=t
        for k in range(4):
            try:
                a=s.v3_call('PATCH',f'/v3/app/worksheets/{LINES}/rows/{r}',app_id=APP,body={'triggerWorkflow':False,'fields':[{'id':i,'value':v} for n,(i,v,_) in x.items()]})
                if a.get('success'): return 1
                e=a
            except Exception as ex_: e=str(ex_)[:120]; time.sleep(1+k)
        err.append((r,str(e)[:150])); return 0
    with cf.ThreadPoolExecutor(6) as ex: n=sum(ex.map(put,D.items()))
    print('written',n,'errors',len(err),err[:3])
