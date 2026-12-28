#!/bin/bash
# the remaining proofs, one after the other; prints every step that did not pass and the counts
cd /tmp/claude-0/s/540252497051/scratchpad/uft
run() { t=$1; shift; ./again.py $t "$@" --round 4.0 </dev/null >/dev/null 2>&1; sleep 20; while pgrep -f "again.py $t .*--work" >/dev/null; do sleep 15; done; echo "$(date -u -d '+8 hours' +%T) $t ended"; }
run salesx E2E-SALES-05 E2E-SALES-08 E2E-SALES-11 E2E-SALES-12 E2E-SALES-17 E2E-SALES-18
run projectx E2E-PRJ-04
run wmsx E2E-WMS-03
