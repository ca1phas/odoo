#!/bin/bash
# at most two machine repeats: the third lane (mrpm) ends after its current flow (18), its flows go to the end of mrpk
cd /tmp/claude-0/s/540252497051/scratchpad/uft
P=$(cat rounds/4.1/mrpm.pid)
while kill -0 $P 2>/dev/null && ! grep -q '^E2E-MRP-18' rounds/4.1/mrpm.log; do sleep 5; done
kill -- -$P 2>/dev/null; ./t mrpm --quit >/dev/null 2>&1; echo "mrpm stopped $(date +%T)"
while kill -0 $(cat rounds/4.1/mrpk.pid) 2>/dev/null; do sleep 30; done
./again.py mrpk E2E-MRP-20 E2E-MRP-19 E2E-MRP-17 E2E-MRP-21 --round 4.1 </dev/null
