#!/bin/bash
# one flow after the other, one browser at a time
cd /tmp/claude-0/s/540252497051/scratchpad/uft
for x in posf:E2E-POS-17 posf:E2E-POS-11 hrf:E2E-HR-03 extraf:E2E-NEW-03 financer:E2E-FIN-09; do t=${x%%:*}; f=${x##*:}; echo "== $f $(date +%H:%M)"
  ./t $t $f --rerun -s 200 > fixes/work/chain.$f.log 2>&1; for i in $(seq 1 14); do tail -1 fixes/work/chain.$f.log | grep -q "still running" || break; ./t $t --wait -s 200 >> fixes/work/chain.$f.log 2>&1; done
  grep -E "FAIL|ERROR|^E2E" fixes/work/chain.$f.log | cut -c1-420; ./t $t --quit; done; echo "== end $(date +%H:%M)"
