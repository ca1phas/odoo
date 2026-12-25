#!/bin/bash
# run a snippet with the module's helpers: q.sh [seconds] < snippet
cd /tmp/claude-0/s/904649822862/scratchpad/uat
cat ../service/st.js ../service/m.js - > ../service/run.js; ./e -t ${1:-95} service < ../service/run.js
