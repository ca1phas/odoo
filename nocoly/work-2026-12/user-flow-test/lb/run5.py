"""python3 lb/run5.py <transfer> <order>   the order gets this transfer as its Components Transfer (own test order), then every lot line of it is named"""
import sys,time,json
from lib import *
from lib import _wf
from hap_cli.core import instance as I
F=json.load(open('lb/turn.json')); X=F['trial5']; MO=ws_id('Manufacturing Orders')
def find(ws,word):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'pageSize':5,'pageIndex':1,'keyWords':word,'filterControls':[],'sortControls':[],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); d=d if isinstance(d,list) else d.get('data'); return d[0]['rowid']
t,m=find(TR,sys.argv[1]),find(MO,sys.argv[2])
def upd(vals):
    x=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',MO,m,'-a',APP,'--fields-json',json.dumps(vals),'--ignore-rules','--no-defaults'],capture_output=True,text=True); print('update',x.returncode,x.stderr[-150:])
upd([{'id':'6b200bba6833155b66a63a4e','value':[t]},{'id':'6b2e2dc1bb0a1fd6d9c6e88e','value':[]}])
def count(fid):
    n=0;ids=set()
    for p in range(1,9):
        x=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':MO,'rowId':m,'controlId':fid,'pageIndex':p,'pageSize':200,'getWorksheet':False}); q=x if isinstance(x,list) else x.get('data',x); q=q if isinstance(q,list) else q.get('data') or []; n+=len(q); ids|={y['rowid'] for y in q}
        if len(q)<200: break
    return n,len(ids)
print('before',count('6b2e2dc1bb0a1fd6d9c6e88e')); info=_wf.get_process_api_info(s,X); inp=[dict(c,value=sys.argv[1]) for c in (info.get('inputs') or info.get('controls') or [])]
t0=now().strftime('%Y-%m-%d %H:%M:%S'); s.workflow_call('process/startProcessByPBC',{'processId':X,'appId':APP,'title':sys.argv[1],'controls':inp})
for _ in range(int(sys.argv[3]) if len(sys.argv)>3 else 12):
    time.sleep(3); R=I.get_history_list(s,X,page_size=3,start_date=t0)['data'] or []
    if R and R[0].get('completeDate'): break
print(R and (R[0]['createDate'],R[0].get('completeDate'),R[0]['status'],(R[0].get('instanceLog') or {}).get('causeMsg'),(R[0].get('instanceLog') or {}).get('nodeName')))
print('after: rows, different lots',count('6b2e2dc1bb0a1fd6d9c6e88e'))
