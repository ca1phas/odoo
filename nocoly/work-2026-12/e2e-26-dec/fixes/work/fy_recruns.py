"""runs of the payments workflows for given payment records: fy_recruns.py <since 'HH:MM:SS'> <record id> …"""
from fy_lib import *
from hap_cli.core.instance import _history_moment as moment
W={'6ac47926a7d6780599905412':'MAIN','6b1613c4406cffbe8ad9d1f5':'book','6b2dbc23fde3866cd887f711':'again'}
if os.path.exists(f'{FIX}/work/fy/newsub.json'): W[json.load(open(f'{FIX}/work/fy/newsub.json'))['id']]='clear link'
def allruns(since,until=None):
    out=[]
    for w in W:
        for pg in range(1,10):
            d={'pageIndex':pg,'pageSize':50,'processId':w,'startDate':moment(since)}
            if until: d['endDate']=moment(until)
            r=tries(s.workflow_call,'instance/getHistoryList',d,method='GET'); l=r if isinstance(r,list) else r.get('data') or r.get('list') or []
            out+=[(w,x) for x in l]
            if len(l)<50: break
    return out
def detail(x):
    d=tries(ins.get_history_detail,s,x['id']); return d
def times(d):
    o=[]
    for w in d.get('works') or []:
        n=(w.get('flowNode') or {}).get('name',''); it=(w.get('workItems') or [{}])[0]; o.append(((it.get('receiveTime') or '')[11:19],(it.get('operationTime') or '')[11:19],n))
    return o
if __name__=='__main__':
    since=f'{now():%Y-%m-%d} '+sys.argv[1]; want=sys.argv[2:]
    L=allruns(since)
    with cf.ThreadPoolExecutor(6) as ex: D=list(ex.map(lambda q:(q[0],q[1],detail(q[1])),L))
    for rec in want:
        print('payment',rec)
        for w,x,d in sorted(D,key=lambda q:q[1].get('createDate')):
            if rec in json.dumps(d): t=times(d); print('   ',W[w],x.get('createDate')[11:],'-',max([a for a,b,c in t]+[b for a,b,c in t] or ['']),'status',x.get('status'),x['id'],len(t),'steps')
