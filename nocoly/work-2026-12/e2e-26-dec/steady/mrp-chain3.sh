#!/bin/bash
# one repeat at a time: after the running 4.1 repeat, the second proof in round 4.2 (01 left out: fails on an app fault; 05: the same)
cd /tmp/claude-0/s/540252497051/scratchpad/uft
while kill -0 $(cat rounds/4.1/mrpk.pid) 2>/dev/null; do sleep 30; done
./again.py mrpk E2E-MRP-02 E2E-MRP-03 E2E-MRP-04 E2E-MRP-11 E2E-MRP-15 E2E-MRP-16 E2E-MRP-18 E2E-MRP-20 E2E-MRP-19 E2E-MRP-06 --round 4.2 --all </dev/null
