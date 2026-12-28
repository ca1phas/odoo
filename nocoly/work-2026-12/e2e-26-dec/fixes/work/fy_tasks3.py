"""own tasks one after the other: fy_tasks3.py <label> <n> <seconds between>"""
import sys; B=sys.argv[1:]; sys.argv=['x',B[0],'0']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_tasks import *
T0=f'{now():%H:%M:%S}'; ids=[]
for k in range(int(B[1])): ids.append(add(TASK,{'Title':f'TEST 28DEC FY {B[0]} s{k+1}','Project':J['p']})); time.sleep(float(B[2]))
time.sleep(30); ok=0; bad=[]
with cf.ThreadPoolExecutor(8) as ex: R_=list(ex.map(lambda t: (t,)+judge(t,S['New']),ids))
for t,g,l in R_:
    ok+=g
    if not g: bad.append((t,l))
    open(f'{FIX}/work/fy/tasks.jsonl','a').write(json.dumps(dict(at=stamp(),label=B[0],kind='s',t=t,ok=g,rows=l))+'\n')
print(T0,hms(),ok,'of',len(ids),'right',bad[:5])
