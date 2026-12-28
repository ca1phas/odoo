#!/bin/bash
# one machine repeat at a time: what still needs one right repeat (round 4.1), then the second proof (round 4.2)
cd /tmp/claude-0/s/540252497051/scratchpad/uft
w(){ while kill -0 $(cat rounds/$1/mrpk.pid) 2>/dev/null; do sleep 30; done; }
./again.py mrpk E2E-MRP-11 E2E-MRP-15 E2E-MRP-16 E2E-MRP-19 E2E-MRP-20 --round 4.1 </dev/null; sleep 5; w 4.1
./again.py mrpk E2E-MRP-02 E2E-MRP-03 E2E-MRP-04 E2E-MRP-11 E2E-MRP-15 E2E-MRP-16 E2E-MRP-18 E2E-MRP-20 E2E-MRP-19 E2E-MRP-06 E2E-MRP-01 --round 4.2 --all </dev/null; sleep 5; w 4.2
echo "chain ended $(date +%T)"
