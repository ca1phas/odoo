#!/bin/bash
# check.sh <module> [more options]: every screen on the live app with pictures, in browser gc
S=/tmp/claude-0/s/904649822862/scratchpad; m=$1; shift; cd $S/deck/wp && timeout 590 node tools/check.mjs --module $m --daemon 9329 --shots $S/deck/tmp-wp/shots/$m "$@" 2>&1 | cut -c1-330 > $S/deck/tmp-wp/check-$m.txt; grep -v '^ok' $S/deck/tmp-wp/check-$m.txt | tail -45
