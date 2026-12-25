#!/bin/bash
# run.sh [seconds] : reads a snippet from stdin, runs it with the helpers in browser gc
S=/tmp/claude-0/s/904649822862/scratchpad; (cat $S/deck/tmp-wp/h.js 2>/dev/null; cat) | (cd $S/uat && ./e -t ${1:-95} gc)
