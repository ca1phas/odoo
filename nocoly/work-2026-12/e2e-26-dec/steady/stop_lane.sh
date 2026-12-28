#!/bin/bash
# Ends the leftover lane 1 (wms9, round 3) once E2E-WMS-15 has done its clean-up step; its flows run in rounds 4.1 and 4.2 anyway.
cd /tmp/claude-0/s/540252497051/scratchpad/uft
ok=1
for i in $(seq 1 165); do
  python3 -c "
import json,sys
L=[json.loads(l) for l in open('rounds/3/wms.jsonl') if '\"at\":\"2026-12-28' in l]
sys.exit(0 if L[-1]['flow']!='E2E-WMS-15' or any(x['flow']=='E2E-WMS-15' and x['no']==13 for x in L) else 1)" && { ok=0; break; }
  sleep 20
done
[ $ok = 0 ] || { echo "E2E-WMS-15 is not finished after 55 minutes: nothing stopped"; exit 1; }
for p in 15346 16150; do c=$(tr '\0' ' ' < /proc/$p/cmdline 2>/dev/null); case "$c" in *"lane.py 1 3"*|*"again.py wms9 --round 3"*) kill $p && echo "ended: ${c##*/}";; esac; done
sleep 3; timeout 30 ./t wms9 --quit </dev/null >/dev/null 2>&1; sleep 2
echo "test browsers now: $(pgrep -fc daemon.js), repeats: $(pgrep -f 'uft/(\./)?again.py' | wc -l)"
