"""runs of the stage note since a time, by task: which tasks were started twice, and how many rows they have.   fy_twice.py <HH:MM:SS>"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_stages import *
from hap_cli.core.instance import _history_moment as moment
W='6b2b7d89fde3866cd806b66e'; out=[]
for pg in range(1,20):
    r=tries(s.workflow_call,'instance/getHistoryList',{'pageIndex':pg,'pageSize':50,'processId':W,'startDate':moment(f'{now():%Y-%m-%d} {A[0]}')},method='GET'); l=r if isinstance(r,list) else r.get('data') or r.get('list') or []; out+=l
    if len(l)<50: break
def det(x):
    d=tries(ins.get_history_detail,s,x['id']); w=d.get('works') or []; n=[(q.get('flowNode') or {}).get('name','') for q in w]; return x['id'],w[0].get('sourceId'),x['createDate'],x.get('title'),x['status'],'It enters the stage' in n or 'It left that stage' in n,len(n)
with cf.ThreadPoolExecutor(8) as ex: D=list(ex.map(det,out))
G=collections.defaultdict(list)
for d in D: G[d[1]].append(d)
import datetime as dt
two=[(t,sorted(l,key=lambda z:z[2])) for t,l in G.items() if len(l)>1]; near=[(t,l) for t,l in two if any((dt.datetime.strptime(b[2],'%Y-%m-%d %H:%M:%S')-dt.datetime.strptime(a[2],'%Y-%m-%d %H:%M:%S')).total_seconds()<9 for a,b in zip(l,l[1:]))]
print(len(D),'runs for',len(G),'tasks; not done:',[d[4] for d in D if d[4]!=2][:5],'; tasks started again within 9 s:',len(near))
for t,l in near:
    q=rows(LOG,[{'controlId':ct(LOG,'Task')['controlId'],'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[t]}],20); print('  ',str(l[0][3])[:44],[(d[2][11:],'noted' if d[5] else 'ended quietly',f'{d[6]} steps') for d in l],'| rows',[(val(LOG,'Stage',x),val(LOG,'Change',x)[:4],x['ctime'][11:]) for x in sorted(q,key=lambda x:x['ctime'])])
