#!/bin/bash
cd /tmp/claude-0/s/904649822862/scratchpad/uat
cat ../service/rc.js - | ./e -t ${1:-98} service
