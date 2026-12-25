#!/bin/bash
# usage: tmp-mrp/r2.sh [secs] <<JS
cd /tmp/claude-0/s/904649822862/scratchpad/uat; (cat mrp_h.js; echo 'page = ems.page;'; cat -) | ./e -t ${1:-95} mrp
