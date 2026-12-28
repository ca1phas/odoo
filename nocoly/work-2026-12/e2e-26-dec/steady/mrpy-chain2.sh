#!/bin/bash
# after mrpy-chain.sh: 11 once more in round 4.1 (its step 5 checked too little until 28 Dec 14:16), then the second proof (round 4.2) of 06, 18, 20, 19, which stand at the end of the list of mrpk
cd /tmp/claude-0/s/540252497051/scratchpad/uft
w() { sleep 20; while kill -0 $(cat rounds/$1/mrpy.pid) 2>/dev/null; do sleep 20; done; }
while pgrep -f steady/mrpy-chain.sh >/dev/null; do sleep 20; done
./again.py mrpy E2E-MRP-11 --round 4.1 --all </dev/null; w 4.1
./again.py mrpy E2E-MRP-06 E2E-MRP-18 E2E-MRP-20 E2E-MRP-19 --round 4.2 --all </dev/null; w 4.2
echo end
