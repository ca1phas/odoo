import json,time,collections,concurrent.futures as cf,datetime
from hap_cli.core.session import Session
from hap_cli.core.instance import _history_moment as moment
s=Session.load('nocoly'); W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]
seen={w['id'] for w in W}
for l in open('fixes/changes.jsonl',encoding='utf-8'):
    o=json.loads(l)
    if o['kind']=='new workflow' and o['id'] not in seen: seen.add(o['id']); W.append(dict(id=o['id'],name=o['name'],ws='(new)',owner='ours'))
S='2026-12-25 16:10:50'; E='2026-12-25 16:13:28'
def one(w):
    n=0; who=collections.Counter()
    for pg in range(1,9):
        r=None
        for k in range(3):
            try: r=s.workflow_call('instance/getHistoryList',{'pageIndex':pg,'pageSize':100,'processId':w['id'],'startDate':moment(S),'endDate':moment(E)},method='GET'); break
            except Exception: time.sleep(.6)
        r=r if isinstance(r,list) else ((r or {}).get('data') or (r or {}).get('list') or [])
        n+=len(r)
        if len(r)<100: break
    return w,n
t=time.time(); 
with cf.ThreadPoolExecutor(14) as ex: R=list(ex.map(one,W))
R=[(n,w) for w,n in R if n]; R.sort(key=lambda x:-x[0]); print('EMS runs in the window:',sum(n for n,_ in R),'in',len(R),'workflows; read in',int(time.time()-t),'s')
own=collections.Counter(); ws=collections.Counter()
for n,w in R: own[w.get('owner')]+=n; ws[w.get('ws')]+=n
print('by owner of the workflow',own.most_common(6)); print('by worksheet',ws.most_common(12))
for n,w in R[:22]: print(n,w.get('ws'),'›',w['name'][:80])
