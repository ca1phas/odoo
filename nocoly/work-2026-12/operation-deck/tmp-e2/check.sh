#!/bin/bash
# check.sh <module> [options]: every screen of a module on the live app with pictures; prints faults, empties, slow ones and the sum
S=/tmp/claude-0/s/904649822862/scratchpad; m=$1; shift; cd $S/deck/plugin && timeout 590 node tools/check.mjs --module $m --daemon 9328 --shots $S/deck/tmp-e2/shots/$m "$@" 2>&1 | cut -c1-330 > $S/deck/tmp-e2/check-$m.txt; grep -v '^ok' $S/deck/tmp-e2/check-$m.txt | tail -45
