#!/bin/bash
# one repeat at a time, tag mrpy: after 01 and 05 in round 4.1 the same in 4.2, then 06 in 4.1 (its second proof runs in the chain of mrpk, round 4.2)
cd /tmp/claude-0/s/540252497051/scratchpad/uft
w() { sleep 20; while kill -0 $(cat rounds/$1/mrpy.pid) 2>/dev/null; do sleep 20; done; }
w 4.1
./again.py mrpy E2E-MRP-01 E2E-MRP-05 --round 4.2 --all </dev/null; w 4.2
./again.py mrpy E2E-MRP-06 --round 4.1 --all </dev/null; w 4.1
echo end
