"""python3 lb/allbad.py <since>   failed and stopped runs of every workflow of the app (published list of now)"""
import sys,json,time,concurrent.futures as cf
from fixlib import s,APP
from hap_cli.core import workflow as W
from hap_cli.core.instance import _history_moment as moment
seen={}
for f in ('flows.jsonl','flows2.jsonl'):
    for l in open('../dates/'+f):
        o=json.loads(l); seen[o['id']]=o['name']
for l in open('fixes/changes.jsonl'):
    o=json.loads(l)
    if 'workflow' in o.get('kind',''): seen.setdefault(o['id'],o.get('name'))
for k,v in json.load(open('lb/turn.json')).items():
    if k in ('turn','body','trial','trial2'): seen[v]='(lane B) '+k
def one(t):
    i,n=t; out=[]
    for st in (3,4):
        for k in range(4):
            try: r=s.workflow_call('instance/getHistoryList',{'pageIndex':1,'pageSize':30,'processId':i,'startDate':moment(sys.argv[1]),'status':st},method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or []); out+=[(x['createDate'],{3:'stopped',4:'FAILED'}[st],n,x.get('title'),(x.get('instanceLog') or {}).get('causeMsg'),(x.get('instanceLog') or {}).get('nodeName'),i,x['id']) for x in r]; break
            except Exception as e: err=e; time.sleep(.6*(k+1))
        else: out.append(('?','UNREAD',n,str(err)[:80],'','',i,''))
    return out
with cf.ThreadPoolExecutor(16) as ex: O=[x for y in ex.map(one,seen.items()) for x in y]
for o in sorted(O,key=str): print(*o,sep=' | ')
print(len(seen),'workflows read since',sys.argv[1],len(O),'failed or stopped')
