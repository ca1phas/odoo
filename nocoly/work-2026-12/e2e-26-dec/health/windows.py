#!/usr/bin/env python3
"""The windows of the buttons (26 Dec 2026): is every field somebody fills in used?  windows.py [--all]   needs health/wfd and health/ws. Read only.
  NOBODY  no step reads it, no field is computed from it and the form does not show it      SHOWN  no step reads it, but it is a visible field of the record      READ-NOT-BY-THIS  another workflow reads it, the button's own does not"""
import sys,json,glob,collections
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import lost2
from lost2 import *
world(); READ=collections.defaultdict(set)
for o in ALL.values():
    if not ON(o.id): continue
    for i,r in o.R.items():
        for a,c in r: READ[c].add(o.id)
        for c,*_ in filt(o.D.get(i,{})): READ[c].add(o.id)
MODW={}
for w in WI.values(): MODW.setdefault(w['ws'],w['module'])
n=collections.Counter(); out=[]; BYBTN=collections.defaultdict(list)
for o in ALL.values():
    t=(o.D.get(o.start) or {}).get('triggerId')
    if t and WI.get(o.id,{}).get('kind')=='button': BYBTN[t].append(o.id)
for p in sorted(glob.glob(WSD)):
    d=json.load(open(p)); ws=d['info']['name']; C={c['controlId']:c for c in d['info']['template']['controls']}
    for b in d.get('btns') or []:
        n['buttons']+=1
        for x in b.get('writeControls') or []:
            c=C.get(x['controlId'])
            if x.get('type')==1 or not c: n['set silently' if c else 'gone']+=1; 
            n['fields']+=1; own=(BYBTN.get(b['btnId']) or [''])[0]
            mine=x['controlId'] in allreads(own) if own else False; other={w for w in READ.get(x['controlId'],()) if w!=own}; comp=[fname(k) for k in closure(x['controlId'])]
            perm=(c or {}).get('fieldPermission') or '111'; k='OWN' if mine else ('READ-NOT-BY-THIS' if other else ('COMPUTED' if comp else ('SHOWN' if perm[0]=='1' else 'NOBODY'))); n[k]+=1
            out.append((k,MODW.get(ws,'-'),ws,b['name'],(c or {}).get('controlName'),perm,x.get('type'),x.get('defsource') or '',own[-5:],[ALL[w].name[:40] for w in list(other)[:2]],comp[:3]))
json.dump(out,open(f'{R}/health/windows.json','w'),ensure_ascii=False); print(dict(n))
for r in out:
    if ('--all' in sys.argv or r[0] in ('NOBODY','READ-NOT-BY-THIS','COMPUTED')) and r[6]!=1: print(r[0],'|',r[1],r[2],'›',r[3],'›',r[4],r[5],'type',r[6],'|',str(r[7])[:60],'| wf',r[8],r[9] or '',r[10] or '')
