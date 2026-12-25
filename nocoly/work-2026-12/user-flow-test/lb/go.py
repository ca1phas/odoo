"""python3 lb/go.py <how many at once>  start the trial that many times at the same moment, then print the times"""
import sys,time,datetime,concurrent.futures as cf
from lib import *
from lib import _wf,_fn
from hap_cli.core import instance as I
F=json.load(open('lb/turn.json')); X=F['trial']; n=int(sys.argv[1]); gap=float(sys.argv[2]) if len(sys.argv)>2 else 0
info=_wf.get_process_api_info(s,X); inp=[dict(c,value='x') for c in (info.get('inputs') or info.get('controls') or [])]
t0=now(); since=(t0-datetime.timedelta(seconds=2)).strftime('%Y-%m-%d %H:%M:%S')
def go(k):
    time.sleep(gap*k); r=s.workflow_call('process/startProcessByPBC',{'processId':X,'appId':APP,'title':f'trial {k}','controls':inp}); return r
with cf.ThreadPoolExecutor(n) as ex: print([str(r)[:40] for r in ex.map(go,range(n))])
end=time.time()+float(sys.argv[3] if len(sys.argv)>3 else 50)
while time.time()<end:
    time.sleep(3); R=I.get_history_list(s,X,page_size=50,start_date=since)['data'] or []
    if len(R)>=n and all(r.get('completeDate') for r in R): break
out=[]
for r in R:
    d=I.get_history_detail(s,r['id']); d=d.get('data',d); w={x['flowNode']['name']:x for x in d['works']}
    g=lambda k,e: ((w.get(k) or {}).get(e) or '')[11:]
    out.append((g('The transfer, when it is my turn','startDate') or '-',r['createDate'][11:],r.get('completeDate','')[11:] if r.get('completeDate') else 'running',r['status'],'waited',g('It waits for its turn','startDate'),g('It waits for its turn','endDate'),'work',g('Work','startDate'),g('Work','endDate'),'given back',g('The next one may start','endDate'),r['id'],(r.get('instanceLog') or {}).get('causeMsg')))
for o in sorted(out): print(*o[1:])
