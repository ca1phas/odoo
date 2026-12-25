#!/bin/bash
# second tester of lane pos2: ./p2.sh [secs] < snippet
cat work-pos/pre2.js rk_h.js - | ./e -t ${1:-100} wms2v 2>&1 | cut -c1-1600
