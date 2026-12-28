"""where the time of the last runs of a workflow went: fy_prof.py <workflow id> <since HH:MM:SS> [how many]"""
from fy_lib import *
from hap_cli.core.instance import _history_moment as moment
from datetime import datetime
w,since=sys.argv[1:3]; k=int(sys.argv[3]) if len(sys.argv)>3 else 4
r=tries(s.workflow_call,'instance/getHistoryList',{'pageIndex':1,'pageSize':30,'processId':w,'startDate':moment(f'{now():%Y-%m-%d} {since}')},method='GET'); l=r if isinstance(r,list) else r.get('data') or r.get('list') or []
for x in sorted(l,key=lambda x:x['createDate'])[:k]:
    d=tries(ins.get_history_detail,s,x['id']); t=[]
    for q in d.get('works') or []:
        n=(q.get('flowNode') or {}).get('name',''); it=(q.get('workItems') or [{}])[0]; t.append(((it.get('receiveTime') or '')[11:19],(it.get('operationTime') or '')[11:19],n,(q.get('flowNode') or {}).get('type')))
    print(x['createDate'][11:],x.get('title'),'status',x['status'],len(t),'steps')
    last=None
    for a,b,n,ty in t:
        if ty==1: continue
        if last and a:
            g=(datetime.strptime(a,'%H:%M:%S')-datetime.strptime(last[0],'%H:%M:%S')).total_seconds()
            if g>=2: print(f'     {last[0]} {last[1][:60]} -> {g:.0f} s')
        last=(a,n)
