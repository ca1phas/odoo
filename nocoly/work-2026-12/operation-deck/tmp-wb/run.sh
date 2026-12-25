#!/bin/bash
S=/tmp/claude-0/s/904649822862/scratchpad; (cat $S/deck/tmp-wb/h.js; cat) | (cd $S/uat && ./e -t ${1:-95} gc) 2>&1 | cut -c1-${2:-1800}
