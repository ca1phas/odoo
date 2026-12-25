#!/bin/bash
# rk.sh [secs] : till helper + stdin
cat work-pos/pre2.js - | ./e -t ${1:-100} recheck2
