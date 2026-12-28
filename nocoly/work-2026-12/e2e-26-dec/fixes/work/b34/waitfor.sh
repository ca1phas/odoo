#!/bin/bash
# waitfor.sh <tag> <module file> <flow filter>: waits until the repeat of that tag has ended, then prints every step that did not pass and the counts
cd /tmp/claude-0/s/540252497051/scratchpad/uft
while pgrep -f "again.py $1 .*--work" > /dev/null; do sleep 15; done
date -u +%T; python3 - "$2" "$3" <<'P'
import json,sys,collections
c=collections.Counter()
for l in open(f'/tmp/claude-0/s/540252497051/scratchpad/uft/rounds/4.0/{sys.argv[1]}.jsonl'):
    r=json.loads(l)
    if r['at']<'2026-12-28 12:14:30' or not any(r['flow'].endswith(x) for x in sys.argv[2].split(',')): continue
    c[(r['flow'][4:],r.get('run'),r['result'])]+=1
    if r['result']!='pass' or r['flow']=='E2E-NEW-22': print(r['at'][11:16],r['flow'][4:],'run',r.get('run'),'step',r['no'],r['result'],(str(r.get('seen')) if r['result']=='fail' else str(r.get('seen'))[-230:] if r['result']=='pass' else str(r.get('note')))[:420])
for k,v in sorted(c.items(),key=str): print(k,v)
P
