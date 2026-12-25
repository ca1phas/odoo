#!/bin/bash
D=/tmp/claude-0/s/904649822862/scratchpad/uat
cat $D/tmp-mrp/h.js $D/tmp-mrp/h12.js - | $D/e -t ${1:-200} mrp
