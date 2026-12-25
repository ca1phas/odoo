#!/bin/bash
S=/tmp/claude-0/s/904649822862/scratchpad; (cat $S/deck/tmp-wc/h.js; cat) | (cd $S/uat && ./e -t ${1:-95} gb)
