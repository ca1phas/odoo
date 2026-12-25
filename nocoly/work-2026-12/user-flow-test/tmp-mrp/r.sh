#!/bin/bash
# r.sh [seconds] < snippet : my helpers + the snippet, in the mrp browser
T=${1:-95}; D=/tmp/claude-0/s/904649822862/scratchpad/uat
cat $D/tmp-mrp/h.js - | $D/e -t $T mrp
