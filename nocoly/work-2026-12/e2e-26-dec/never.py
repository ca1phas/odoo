#!/usr/bin/env python3
"""Which live workflows have run, and when last?   ./never.py [--since "2026-12-26 13:00"]     read only; one call per workflow
   writes health/lastrun.json {id: [last run, status]}; prints per module how many have never run (or not since the time given)"""
import collections, concurrent.futures as cf, json, os, sys, time
from hap_cli.core.session import Session
from hap_cli.core.instance import _history_moment as moment
R=os.path.dirname(os.path.abspath(__file__)); s=Session.load('nocoly'); W=[w for w in json.load(open(f'{R}/snap/wfindex.json')) if w['on']]
since=sys.argv[sys.argv.index('--since')+1] if '--since' in sys.argv else '2026-09-01 00:00'
def one(w):
    d={'pageIndex':1,'pageSize':1,'processId':w['id'],'startDate':moment(since)}
    for k in range(4):
        try:
            r=s.workflow_call('instance/getHistoryList',d,method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or []); return w,(r[0].get('createDate'),r[0].get('status')) if r else None
        except Exception as e: err=e; time.sleep(.6*(k+1))
    return w,('?',repr(err)[:80])
t=time.time()
with cf.ThreadPoolExecutor(24) as ex: res=list(ex.map(one,W))
json.dump({w['id']:x for w,x in res},open(f'{R}/health/lastrun.json','w'))
c=collections.Counter(w['module'] for w,x in res if not x); n=collections.Counter(w['module'] for w,x in res); kinds=collections.Counter((w['module'],w['kind']) for w,x in res if not x)
print(round(time.time()-t),'s;',sum(c.values()),'of',len(W),'live workflows have not run since',since,'| unreadable',sum(1 for w,x in res if x and x[0]=='?'))
for m in n: print(f'{m or "none"}: {c[m]} of {n[m]} |',', '.join(f'{k[1]} {v}' for k,v in kinds.items() if k[0]==m))
