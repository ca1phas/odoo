#!/bin/bash
# waits for my queue (mrpy: 06 and 11 in 4.1, then 06 18 20 19 in 4.2); ends at a wrong step or when all is done
cd /tmp/claude-0/s/540252497051/scratchpad/uft
for r in 4.1 4.1 4.2; do sleep 75; o=$(./wait.py mrpy $r); echo "$o"; echo "$o" | head -1 | grep -q "wrong step" && exit; done
