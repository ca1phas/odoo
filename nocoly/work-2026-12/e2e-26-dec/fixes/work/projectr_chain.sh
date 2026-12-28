#!/bin/bash
# one flow after the other, one browser at a time:  projectr_chain.sh tag:FLOW …
cd /tmp/claude-0/s/540252497051/scratchpad/uft; L=fixes/work/projectr_chain.log
for x in "$@"; do t=${x%%:*}; f=${x##*:}; echo "## $(date -d '+8 hours' '+%H:%M') $f start" >> $L; echo "await ems.list('Contacts', 'Contacts'); await sleep(3000); log('warm');" | ./t $t --look -s 60 >> $L 2>&1; o=$(./t $t $f --rerun -s 200 </dev/null 2>&1); echo "$o" | cut -c1-700 >> $L
  for i in $(seq 1 16); do echo "$o" | grep -q "^$f run [0-9]*:" && break; echo "$o" | grep -q "STOP\|start failed" && break; o=$(./t $t --wait -s 230 </dev/null 2>&1); echo "$o" | cut -c1-700 >> $L; done
  ./t $t --quit </dev/null >> $L 2>&1; echo "## $(date -d '+8 hours' '+%H:%M') $f end" >> $L; done; echo "## all done" >> $L
