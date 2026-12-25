#!/bin/bash
# check.sh <module> [more options]: every screen on the live app with pictures, through my browser gc; prints faults, slow ones, empties and the sum
S=/tmp/claude-0/s/904649822862/scratchpad; m=$1; shift; cd $S/deck/tmp-wb/next && timeout 590 node tools/check.mjs --module $m --daemon 9329 --shots $S/deck/tmp-wb/shots/$m "$@" 2>&1 | cut -c1-330 > $S/deck/tmp-wb/check-$m.txt; grep -v '^ok' $S/deck/tmp-wb/check-$m.txt | tail -40; grep -c '^ok' $S/deck/tmp-wb/check-$m.txt
