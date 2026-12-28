#!/usr/bin/env python3
"""Which runs of a workflow took a step (read only).  ran.py <workflow id> "2026-12-20 00:00" "part of a step name;another" [--only]     --only = just the runs with at least one of them"""
import sys,json,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s=Session.load('nocoly')
def hist(wf,since,pages=3,until=''):
    out=[]
    for p in range(1,pages+1):
        d={'pageIndex':p,'pageSize':50,'processId':wf,'startDate':I._history_moment(since)}
        if until: d['endDate']=I._history_moment(until)
        r=s.workflow_call('instance/getHistoryList',d,method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or []); out+=r
        if len(r)<50: break
    return out
def works(rid):
    for k in range(4):
        try: d=I.get_history_detail(s,rid); return (d.get('data',d)).get('works') or []
        except Exception as e: err=e
    return []
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')]; R=hist(a[0],a[1]); pats=[x.strip().lower() for x in a[2].split(';')]
    with cf.ThreadPoolExecutor(8) as ex: WK=list(ex.map(lambda r:works(r['id']),R))
    n=0
    for r,w in sorted(zip(R,WK),key=lambda z:z[0].get('createDate') or ''):
        got=[(x['flowNode']['name'][:44],x.get('status'),(x.get('startDate') or '')[11:]) for x in w if any(p in (x['flowNode'].get('name') or '').lower() for p in pats)]
        if got or '--only' not in sys.argv: n+=1; print(r.get('createDate'),r.get('title'),r.get('status'),r['id'],got)
    print(len(R),'runs read,',n,'shown')
