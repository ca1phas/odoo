#!/usr/bin/env python3
"""Write nocoly/USER-FLOW-TEST-2026-12.md: head.md + the tables. State of a finding: fixes.json {id:{state,what,at}}, else from the second check."""
import json, collections
from pathlib import Path
H=Path(__file__).resolve().parent; UAT=H.parent/'uat'; d=json.load(open(H/'site/data.json',encoding='utf-8'))
LANES={'crm':['crm'],'sales':['sales','salesb'],'pos':['pos'],'purchase':['purchase'],'wms':['wms','wmsb','wmsc','wmsd','wmsz'],'mrp':['mrp','mrpb'],'service':['service'],'finance':['finance','finb'],'hr':['hr'],'project':['project'],'master':['master']}
NAME={'crm':'CRM','sales':'Sales','pos':'Point of Sale','purchase':'Purchase','wms':'Inventory (WMS)','mrp':'Manufacturing (MRP)','service':'Service and assets: repair, maintenance, fleet','finance':'Finance and accounting','hr':'Human resources','project':'Projects and timesheets','master':'Master data and platform'}
T={}
for l in sum(LANES.values(),[]):
    for y in json.load(open(UAT/f'verdicts/{l}.json',encoding='utf-8'))['findings']: T[y['id']]=y
fx=json.load(open(H/'fixes.json',encoding='utf-8')) if (H/'fixes.json').exists() else {}
cell=lambda s:' '.join(str(s).replace('|','/').split())
def state(p):
    f=fx.get(p['id'])
    if f: return f['state']+(f": {cell(f['what'])}" if f.get('what') else '')
    return {'confirmed':'open','fixed_meanwhile':'done by a colleague before the repairs began','by_design':'not counted: a written decision','not_confirmed':'not counted: not seen again'}[p['c']]
out=['| Module | Jobs | Works | Partly | Has a bug | Bugs | Missing features |','|---|--:|--:|--:|--:|--:|--:|']
for m in d['modules']: out.append(f"| {NAME[m['id']]} | {m['flows']} | {m['v']['satisfied']} | {m['v']['partly']} | {m['v']['bug']} | {m['bug']} | {m['gap']} |")
a=d['all']; out.append(f"| **All** | **{a['flows']}** | **{a['v']['satisfied']}** | **{a['v']['partly']}** | **{a['v']['bug']}** | **{a['bug']}** | **{a['gap']}** |"); mods='\n'.join(out)
own=collections.Counter()
for p in d['finds']:
    if p['c']=='confirmed': own[(min(p['own'],key=lambda o:(str(p['who']).find(o)%10**6)),p['k'])]+=1  # the name that stands first in the finding
lab={'platform':'the platform (HAP itself)','?':'not found out'}
out=['| Cause sits with | Bugs | Missing features |','|---|--:|--:|']+[f"| {lab.get(o,o)} | {own[(o,'bug')]} | {own[(o,'gap')]} |" for o in ('Travis','Casimir','Teh Li Wei','platform','?')]
out.append(f"| **All still open on the morning of 25 December** | **{sum(n for (o,k),n in own.items() if k=='bug')}** | **{sum(n for (o,k),n in own.items() if k=='gap')}** |"); owners='\n'.join(out)
S=['## The list','','B is a bug, G a missing feature. *Job* is the flow on the page where it was seen.','']
for m in d['modules']:
    l=[p for p in d['finds'] if p['m']==m['id']]; l.sort(key=lambda p:(p['k']!='bug',p['id'].split('-')[0],int(''.join(c for c in p['id'].split('-')[1] if c.isdigit()))))
    S+=[f"### {NAME[m['id']]}",'','| No. | What is wrong or missing | Cause sits with | Job | State |','|---|---|---|---|---|']
    S+=[f"| {p['id']} | {cell(T[p['id']]['title'])} | {', '.join(lab.get(o,o) for o in p['own'])} | {p['f']} | {state(p)} |" for p in l]+['']
t=(H/'head.md').read_text('utf-8').replace('@@MODULES@@',mods).replace('@@OWNERS@@',owners)+'\n'.join(S).rstrip()+'\n'
Path('/home/user/odoo/nocoly/USER-FLOW-TEST-2026-12.md').write_text(t,'utf-8'); print(len(t)//1024,'KB',t.count('\n'),'lines; findings',len(d['finds']))
