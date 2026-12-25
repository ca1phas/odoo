#!/usr/bin/env python3
"""./watch.py [since]   the state of the repairs, and whether they do harm: counts per lane, locks, changed workflows that are off or half published, failed runs of the whole app"""
import json, os, re, subprocess, sys, collections, concurrent.futures as cf, datetime
from fixlib import s, wf_info, FIX, UAT, now
since=sys.argv[1] if len(sys.argv)>1 else '2026-12-25 11:31'
print(now().strftime('%H:%M')); print(subprocess.run([f'{UAT}/todo.py','all'],capture_output=True,text=True).stdout.strip())
ch=[json.loads(l) for l in open(f'{FIX}/changes.jsonl',encoding='utf-8') if l.strip()]
print('changes',dict(collections.Counter(c['kind'] for c in ch)),'by lane',dict(collections.Counter(c.get('lane') for c in ch)))
for x in os.listdir(f'{FIX}/locks'):
    w=json.load(open(f'{FIX}/locks/{x}/who')); age=(now().replace(tzinfo=None)-datetime.datetime.strptime('2026-'+w['at'],'%Y-%m-%d %H:%M:%S')).total_seconds()/60
    if age>25: print(f'OLD LOCK {x} {w} {age:.0f} min')
ids={c['id']:c for c in ch if c['kind']=='workflow'}
with cf.ThreadPoolExecutor(8) as ex:
    for i,n in zip(ids,ex.map(lambda i:wf_info(i),ids)):
        if n['status']!=2 or not n['on']: print('LOOK:',n['name'],i,'status',n['status'],'on',n['on'],'last',n['last'],n['by'],'lane',ids[i]['lane'],ids[i]['finding'])
r=subprocess.run(['python3',f'{UAT}/hist.py','--since',since,'--status','failed'],capture_output=True,text=True,timeout=100).stdout.splitlines()
g=collections.OrderedDict()
for l in r:
    if '| failed |' in l:
        p=[x.strip() for x in l.split(' | ')]; g.setdefault((p[2],p[4]),[]).append((p[0][11:16],p[3][:34],p[5]))
nm={c['name'] for c in ch if c['kind']=='workflow'}
for (w,c),v in g.items(): print(('** OURS ' if w.split(' › ')[-1] in nm else '   ')+w[:70],'|',c[:110],'|',len(v),'x',v[0][0],'-',v[-1][0],'|',v[-1][1],v[-1][2])
print(r[-1] if r else 'no history')
