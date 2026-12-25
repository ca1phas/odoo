#!/bin/bash
cd /tmp/claude-0/s/904649822862/scratchpad/uat; cat work-pos/pre2.js rk2/lib.js - | ./e -t ${1:-100} recheck2
