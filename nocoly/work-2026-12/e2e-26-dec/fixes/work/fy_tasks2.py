"""own tasks that stand in New for a while; then two writes at the same instant (stage, project): two starts.   fy_tasks2.py <label> <n>   wanted: New/p +1, New/p -1, In Progress/q +1"""
import sys; B=sys.argv[1:]; sys.argv=['x',B[0],'0']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_tasks import *
import threading
n=int(B[1])
def mk(k): return add(TASK,{'Title':f'TEST 28DEC FY {B[0]} e{k}','Project':J['p'],'Stage':S['New']})
with cf.ThreadPoolExecutor(8) as ex: T_=list(ex.map(mk,range(1,n+1)))
time.sleep(24)
def two(t):
    bar=threading.Barrier(2); err=[]
    def w(v):
        bar.wait()
        try: upd(TASK,t,v)
        except Exception as e: err.append(repr(e)[:100])
    th=[threading.Thread(target=w,args=(v,)) for v in ({'Stage':S['In Progress']},{'Project':J['q']})]; [x.start() for x in th]; [x.join() for x in th]; return err
with cf.ThreadPoolExecutor(5) as ex: print([e for e in ex.map(two,T_) if e])
time.sleep(36); ok=0
for t in T_:
    l=rowsof(t); c=collections.Counter()
    for x in l: c[(sids(LOG,'Stage',x) or [''])[0],(sids(LOG,'Project',x) or [''])[0]]+=float(val(LOG,'Change',x) or 0)
    c={k:v for k,v in c.items() if v}; g=c=={(S['In Progress'],J['q']):1.0}; ok+=g; print('RIGHT' if g else 'WRONG',[(val(LOG,'Stage',x),val(LOG,'Project',x)[-1:],val(LOG,'Change',x)[:4],x['ctime'][11:]) for x in l],'' if g else t)
    open(f'{FIX}/work/fy/tasks.jsonl','a').write(json.dumps(dict(at=stamp(),label=B[0],kind='e',t=t,ok=g))+'\n')
print(hms(),ok,'of',n,'right')
