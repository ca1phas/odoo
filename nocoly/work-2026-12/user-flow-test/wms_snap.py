#!/usr/bin/env python3
# read-only: snapshot of all stock rules, routes, operation types, locations (names, links, switches) to compare before and after.  wms_snap.py save|cmp <name>
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from wms_rows import *
WS={'Stock Rules':None,'Routes':None,'Operation Types':None,'Locations':None,'Warehouses':None}
out={}
for ws in WS:
    cs={c['controlId']:c for c in controls(ws)}; d={}
    for r in rows(ws):
        x={}
        for k,c in cs.items():
            if c['type'] in (22,52,51,49,14,42) or k in ('utime','uaid','_updateAt','wfstatus'): continue
            v=r.get(k)
            if v in (None,'','[]'): continue
            if c['type'] in (29,35): v='|'.join(sorted(str(rel(v)).split('|'))) if not isinstance(rel(v),list) else '|'.join(sorted(map(str,rel(v))))
            x[c['controlName']]=v
        x['_mod']=r.get('utime') or r.get('_updateAt'); d[r['rowid']]=x
    out[ws]=d
f=f'/tmp/claude-0/s/904649822862/scratchpad/uat/tmp_wms_{sys.argv[2]}.json'
if sys.argv[1]=='save': json.dump(out,open(f,'w'),ensure_ascii=False); print({k:len(v) for k,v in out.items()})
else:
    old=json.load(open(f)); own=('UWA','UWX','UWB','TEST UAT WMS')
    for ws in out:
        a,b=old[ws],out[ws]; t=lambda x: json.dumps(x,ensure_ascii=False)
        for i in b:
            nm=next((str(v) for k,v in b[i].items() if k in('Rule Name','Route','Operation Type','Full Location Path','Warehouse')),'')[:70]
            if i not in a: print(ws,'NEW', nm) if any(o in t(b[i]) for o in own) else print(ws,'NEW (not mine)',nm); continue
            diff={k:(a[i].get(k),b[i].get(k)) for k in set(a[i])|set(b[i]) if a[i].get(k)!=b[i].get(k) and k!='_mod'}
            if diff: print(ws,'CHANGED',nm,json.dumps(diff,ensure_ascii=False)[:400])
        for i in a:
            if i not in b: print(ws,'GONE',i)
