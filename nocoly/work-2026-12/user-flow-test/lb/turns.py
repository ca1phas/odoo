"""python3 lb/turns.py <since> [until]   the reservations of each transfer: when each one had its turn; says when two had it at once"""
import sys,collections,concurrent.futures as cf,time
from dur import rows
from hap_cli.core import instance as I
from fixlib import s
A=[]
for w,n in (('6ac628f6f43c1c6efbfc45cd','RESERVE'),('6afc6b3d13d72f8ee4cd4ee6','CHECK'),('6ac5afa8f43c1c6efbf32dea','BUTTON')):
    A+=[(n,r) for r in rows(w,sys.argv[1],next((a for a in sys.argv[2:] if a[0]!='-'),''))]
def one(t):
    n,r=t
    for k in range(4):
        try: d=I.get_history_detail(s,r['id']); break
        except Exception as e: err=e; time.sleep(.5)
    d=d.get('data',d); w={}
    for x in d['works']: w.setdefault(x['flowNode']['name'],x)
    a=(w.get('Current') or {}).get('startDate') or ''; rel=[x.get('endDate') for k,x in w.items() if k in ('The second look may start','The next reservation may start') and x.get('endDate')]
    core='Release Reservation' in w
    return r['title'],a[11:],min(rel)[11:] if rel else '',n,core,r['status'],r['createDate'][11:],r['id']
with cf.ThreadPoolExecutor(10) as ex: O=list(ex.map(one,A))
by=collections.defaultdict(list)
for o in O: by[o[0]].append(o)
two=0; multi=0
for t,l in sorted(by.items()):
    l=sorted([o for o in l if o[1]],key=lambda o:(o[1],o[2] or '99')); multi+=len(l)>1
    for p,q in zip(l,l[1:]):
        if p[2]=='' or q[1]<p[2]: two+=1; print('  TWO AT ONCE',t,p[1:],q[1:])
    if '-v' in sys.argv and len(l)>1: print(t,[(o[3],o[6]+' came',o[1]+'-'+o[2]) for o in l])
noturn=[o for o in O if not o[4]]
print(len(O),'reservations of',len(by),'transfers;',multi,'transfers were looked at more than once;',two,'times two at once;',len([o for o in O if o[5]==4]),'failed;',len([o for o in O if o[5]==1]),'still running; without a core (closed transfer or no turn):',[(o[0],o[3],o[6]) for o in noturn][:6])
