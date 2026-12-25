#!/bin/bash
cd /tmp/claude-0/s/904649822862/scratchpad/uat; cat work-sales/h.js - | ./e -t ${T:-150} sales | cut -c1-${W:-900}
