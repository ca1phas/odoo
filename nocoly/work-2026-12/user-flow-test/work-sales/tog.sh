#!/bin/bash
# tog.sh: Optional Line of the test heading off and seen 0, then on; prints quantities
cd /tmp/claude-0/s/904649822862/scratchpad/uat
u(){ hap --profile nocoly worksheet record update 6ab0c740e43d174ab37535b2 250b2c35-f231-4761-b226-32ba39126980 --ignore-rules --fields-json "$1" 2>&1 | head -c 200; }
u '[{"id":"6b2e1d354c38d63d3e83e7b2","value":"0"},{"id":"6ab0d4bbe43d174ab3753782","value":"0"}]'; sleep 9; u '[{"id":"6ab0d4bbe43d174ab3753782","value":"1"}]'; sleep 16
