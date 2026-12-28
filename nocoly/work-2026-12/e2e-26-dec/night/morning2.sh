#!/bin/bash
# The morning half of the night flows for the second evening, by script only, from 09:01 on.
cd "$(dirname "$0")/.."; S=$(( $(date -d "2026-12-28 01:01:30 UTC" +%s) - $(date +%s) )); [ $S -gt 0 ] && sleep $S; touch NOLANE
one(){ T=$1; F=$2; sed '1,/^\/\/ ═══ part 2/d' tests/extra/$F.js > /dev/shm/$F.p2.js; ./t $T $F --part 2 -s 235 < /dev/shm/$F.p2.js > night/$F.morning2.log 2>&1; for i in 1 2 3 4 5; do tail -2 night/$F.morning2.log | grep -q "still running" || break; ./t $T --wait -s 235 </dev/null >> night/$F.morning2.log 2>&1; done; }
(for F in E2E-NEW-01 E2E-NEW-02 E2E-NEW-03 E2E-NEW-04; do one extra3b $F; done; ./t extra3b --quit </dev/null >/dev/null 2>&1) & (for F in E2E-NEW-05 E2E-NEW-06 E2E-NEW-07; do one extra4b $F; done; ./t extra4b --quit </dev/null >/dev/null 2>&1) & wait
python3 - <<'P'
import json,os
for t in ('extra3b','extra4b'):
    p=f'results/{t}.jsonl'; R={}
    if not os.path.exists(p): continue
    for l in open(p): x=json.loads(l); R.setdefault((x['flow'],x['run']),{})[x['no']]=x
    last={f:max(r for g,r in R if g==f) for f,_ in R}
    for f,r in sorted(last.items()): v=R[(f,r)]; print(f[4:],'run',r,' '.join(f"{n}{v[n]['result'][0]}" for n in sorted(v)),'|',[(n,str(v[n].get('seen'))[-260:]) for n in sorted(v) if v[n]['result'] in('fail','error')][:3])
P
