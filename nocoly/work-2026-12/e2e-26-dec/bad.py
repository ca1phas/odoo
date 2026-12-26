#!/usr/bin/env python3
"""bad.py <module> <FLOW> [more modules] [--round N]   failed (and stopped) workflow runs since the present run of a flow began"""
import concurrent.futures as cf, collections, json, os, re, sys, time
from hap_cli.core.session import Session
from hap_cli.core.instance import _history_moment as moment
R=os.path.dirname(os.path.abspath(__file__)); rnd=''
if '--round' in sys.argv: i=sys.argv.index('--round'); rnd=sys.argv[i+1]; del sys.argv[i:i+2]
k,flow=sys.argv[1:3]; RES=f'{R}/rounds/{rnd}' if rnd else f'{R}/results'; ST=f'{R}/rounds/{rnd}/state' if rnd else f'{R}/state'
F=next((f for f in json.load(open(f'{R}/flows/{k}.json'))['flows'] if f['id']==flow),None) or sys.exit('no flow '+flow); run=json.load(open(f'{ST}/{flow}.json'))['run']
first=None
for f in [x for x in os.listdir(RES) if x.endswith('.jsonl')]:
    for l in open(f'{RES}/{f}'):
        r=json.loads(l)
        if r['flow']==flow and r['run']==run:
            t=time.mktime(time.strptime(r['at'],'%Y-%m-%d %H:%M:%S'))-r.get('secs',0)-20; first=min(first or t,t)
if not first: sys.exit(f'{flow} has no logged step yet')
since=time.strftime('%Y-%m-%d %H:%M:%S',time.localtime(first)); mods={k,*F['modules'],*sys.argv[3:]}
W=[w for w in json.load(open(f'{R}/snap/wfindex.json')) if w['on'] and w['module'] in mods]; s=Session.load('nocoly')
def one(t):
    w,st=t; d={'pageIndex':1,'pageSize':30,'processId':w['id'],'startDate':moment(since),'status':st}
    for n in range(4):
        try: r=s.workflow_call('instance/getHistoryList',d,method='GET'); return [(w,st,x) for x in (r if isinstance(r,list) else r.get('data') or r.get('list') or [])]
        except Exception as e: err=e; time.sleep(.6*(n+1))
    return [(w,0,repr(err)[:120])]
with cf.ThreadPoolExecutor(16) as ex: res=[x for y in ex.map(one,[(w,st) for w in W for st in (4,3)]) for x in y]
fail=[]; stop=collections.Counter()
for w,st,x in res:
    if st==0: print('could not read',w['name'],x); continue
    if str(x.get('createDate') or '')<since: continue
    l=x.get('instanceLog') or {}; why=' at step '.join(v for v in (l.get('causeMsg') or '',l.get('nodeName') or '') if v)
    if st==4: fail.append((x.get('createDate'),f"{x.get('createDate')[11:]} {w['ws']} › {w['name']} | {str(x.get('title') or x.get('entityName') or '')[:60]} | {why[:160]} | run {x.get('id')} wf {w['id']}"))
    else: stop[(w['ws']+' › '+w['name'],why[:110])]+=1
print(f"since {since[11:]}, {len(W)} workflows of {' '.join(sorted(mods))}: {len(fail)} failed, {sum(stop.values())} stopped")
for _,l in sorted(fail)[-14:]: print('FAILED',l)
for (n,why),c in stop.most_common(6): print(f'stopped {c}x {n} | {why}')
