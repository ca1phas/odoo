#!/bin/bash
# check.sh <module> [more options]: every screen on the live app with pictures; prints faults, empties, slow ones and the sum
S=/tmp/claude-0/s/904649822862/scratchpad; m=$1; shift; cd $S/deck/wc && timeout 590 node tools/check.mjs --module $m --daemon 9328 --shots $S/deck/tmp-wc/shots/$m "$@" 2>&1 | cut -c1-330 > $S/deck/tmp-wc/check-$m.txt; grep -v '^ok' $S/deck/tmp-wc/check-$m.txt | tail -45
