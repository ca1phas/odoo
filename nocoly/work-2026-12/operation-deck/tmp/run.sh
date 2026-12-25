#!/bin/bash
# run.sh <seconds> : reads a snippet from stdin, runs it with the deck helpers in my browser
S=/tmp/claude-0/s/904649822862/scratchpad; (cat $S/deck/tmp/h.js; cat) | (cd $S/uat && ./e -t ${1:-90} gc)
