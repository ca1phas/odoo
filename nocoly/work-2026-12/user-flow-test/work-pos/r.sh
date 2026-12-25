#!/bin/bash
cd /tmp/claude-0/s/904649822862/scratchpad/uat; cat work-pos/pre2.js "$1" | ./e ${2:+-t $2} pos
