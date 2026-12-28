#!/bin/bash
# runs flows one after the other and waits for each; output in fixes/work/pc_flow_<id>.txt
cd /tmp/claude-0/s/540252497051/scratchpad/uft
for f in "$@"; do o=fixes/work/pc_flow_$f.txt; ./t extrar $f --rerun -s 230 </dev/null > $o 2>&1; for i in 1 2 3 4 5 6 7 8; do tail -3 $o | grep -qi -- "--wait\|still running" || break; ./t extrar --wait -s 230 >> $o 2>&1; done; echo "== end $f $(date -u +%H:%M)" >> $o; done
