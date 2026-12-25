#!/bin/bash
# p.sh [-t secs] : run a snippet with my helper P already loaded
cd /tmp/claude-0/s/904649822862/scratchpad/uat
T=88; if [ "$1" = "-t" ]; then T=$2; shift 2; fi
{ echo "const P=(()=>{const f='/tmp/claude-0/s/904649822862/scratchpad/uat/purchase-work/run/h.js';delete process.mainModule.constructor._cache[f];return process.mainModule.require(f)(ems,api,L);})();"; cat; } | ./e -t $T recheck3
