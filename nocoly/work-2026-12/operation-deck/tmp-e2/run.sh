#!/bin/bash
# run.sh [seconds] : reads a snippet from stdin, runs it with the helpers above in browser gb
S=/tmp/claude-0/s/904649822862/scratchpad; (cat $S/deck/tmp-e2/h.js; cat) | (cd $S/uat && ./e -t ${1:-95} gb)
