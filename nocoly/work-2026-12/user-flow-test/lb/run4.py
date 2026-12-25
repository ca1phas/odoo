"""python3 lb/run4.py <transfer> <order>   the trial; then how many lots stand on the order"""
import sys,time,json
from lib import *
from lib import _wf,_fn
from hap_cli.core import instance as I
F=json.load(open('lb/turn.json')); X=F['trial4']; P=F['p4']; MO=ws_id('Manufacturing Orders')
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':MO,'viewId':MO,'appId':APP,'searchType':1,'status':1,'pageSize':5,'pageIndex':1,'keyWords':sys.argv[2],'filterControls':[],'sortControls':[],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); d=d if isinstance(d,list) else d.get('data'); rid=d[0]['rowid']
def count(fid):
    n=0;ids=set()
    for p in range(1,9):
        x=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':MO,'rowId':rid,'controlId':fid,'pageIndex':p,'pageSize':200,'getWorksheet':False}); q=x if isinstance(x,list) else x.get('data',x); q=q if isinstance(q,list) else q.get('data') or []; n+=len(q); ids|={y['rowid'] for y in q}
        if len(q)<200: break
    return n,len(ids)
info=_wf.get_process_api_info(s,X); inp=[dict(c,value={'transfer':sys.argv[1],'mo':sys.argv[2]}[c['controlName']]) for c in (info.get('inputs') or info.get('controls') or [])]
t0=now().strftime('%Y-%m-%d %H:%M:%S'); print('before',count('6b2e2dc1bb0a1fd6d9c6e88e')); s.workflow_call('process/startProcessByPBC',{'processId':X,'appId':APP,'title':sys.argv[1],'controls':inp})
for _ in range(15):
    time.sleep(2); R=I.get_history_list(s,X,page_size=3,start_date=t0)['data'] or []
    if R and R[0].get('completeDate'): break
print(R and (R[0]['createDate'],R[0].get('completeDate'),R[0]['status'],(R[0].get('instanceLog') or {}).get('causeMsg'),(R[0].get('instanceLog') or {}).get('nodeName')))
print('after: rows, different lots',count('6b2e2dc1bb0a1fd6d9c6e88e'))
