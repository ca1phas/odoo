#!/usr/bin/env python3
"""Workflow run history (read-only). A failed run shows nothing in the app, so read this after every flow.
   ./hist.py --since "2026-12-24 17:05" [--until "..."] [--module crm | --ws Orders,Invoices | --wf <id>,<id>] [--status failed|stopped|all] [--by me]
   Prints failed and stopped runs only (default); --status all lists every run with its result.
   HAP gives 50 runs of a workflow at a time, the newest. --title "<name of the record>" asks HAP for the runs of that record; --every reads all pages."""
import argparse, concurrent.futures as cf, json, os, sys, time
from hap_cli.core.session import Session
from hap_cli.core.instance import _history_moment as moment
R=os.path.dirname(os.path.abspath(__file__))
ap=argparse.ArgumentParser(); ap.add_argument('--since',required=True); ap.add_argument('--until',default=''); ap.add_argument('--module',default=''); ap.add_argument('--ws',default=''); ap.add_argument('--wf',default=''); ap.add_argument('--status',default='bad'); ap.add_argument('--grep',default=''); ap.add_argument('--full',action='store_true'); ap.add_argument('--title',default=''); ap.add_argument('--every',action='store_true')
a=ap.parse_args()
W=json.load(open(f'{R}/snap/wfindex.json'))
sel=W
if a.wf: W+=[dict(id=i,name='(new) '+i,ws='?',module='',kind='',on=True,owner='',modified='') for i in a.wf.split(',') if i not in {w['id'] for w in W}]; sel=[w for w in W if w['id'] in a.wf.split(',')]
elif a.ws: names=[x.strip() for x in a.ws.split(',')]; sel=[w for w in W if w['ws'] in names]
elif a.module: sel=[w for w in W if w['module']==a.module]
sel=[w for w in sel if w['on'] or a.wf]
ST={1:'running',2:'done',3:'stopped',4:'failed',5:'waiting',6:'?6'}
want={'bad':[4,3],'failed':[4],'stopped':[3],'all':[0]}[a.status]
s=Session.load('nocoly')
def one(t):
    w,st=t; d={'pageIndex':1,'pageSize':50,'processId':w['id'],'startDate':moment(a.since)}
    if st: d['status']=st
    if a.until: d['endDate']=moment(a.until)
    if a.title: d['title']=a.title
    for k in range(4):
        try:
            r=s.workflow_call('instance/getHistoryList',d,method='GET'); r=r if isinstance(r,list) else (r.get('data') or r.get('list') or [])
            while a.every and len(r)==50*d['pageIndex'] and d['pageIndex']<40: d['pageIndex']+=1; q=s.workflow_call('instance/getHistoryList',d,method='GET'); r+=q if isinstance(q,list) else (q.get('data') or q.get('list') or [])
            return [(w,x) for x in r]
        except Exception as e: err=e; time.sleep(.7*(k+1))
    return [(w,{'error':repr(err)[:200]})]
with cf.ThreadPoolExecutor(14) as ex: res=[x for y in ex.map(one,[(w,st) for w in sel for st in want]) for x in y]
def cause(x):
    l=x.get('instanceLog') or {}; return ' at step '.join(v for v in (l.get('causeMsg') or '', l.get('nodeName') or '') if v)
out=[]
for w,x in res:
    if 'error' in x: print('COULD NOT READ',w['name'],x['error']); continue
    title=(x.get('title') or '') or (x.get('entityName') or ''); line=f"{x.get('createDate')} | {ST.get(x.get('status'),x.get('status'))} | {w['ws']} › {w['name']} | {title} | {cause(x)} | run {x.get('id')}"
    if a.grep and a.grep.lower() not in line.lower(): continue
    out.append(line+('\n   '+json.dumps(x,ensure_ascii=False)[:1500] if a.full else ''))
print('\n'.join(sorted(out)) if out else 'no such runs'); print(f'-- {len(sel)} workflows read since {a.since}, {len(out)} run(s) listed')
