#!/bin/bash
# all.sh : check.mjs over the modules one after the other
cd /tmp/claude-0/s/904649822862/scratchpad/deck/tmp-e2; rm -f c-*.log; for m in "$@"; do ./check.sh $m > c-$m.log 2>&1; done; echo done > c-all.log
