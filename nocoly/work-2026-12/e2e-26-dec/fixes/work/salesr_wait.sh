#!/bin/bash
# wait until one more line "-- end" (or a FAIL/ERROR line) appears in the chain log, at most 230 s; prints the new result lines only
cd /tmp/claude-0/s/540252497051/scratchpad/uft; L=tmp/salesr/chain.log; S=tmp/salesr/chain.seen; [ -f $S ] || echo 0 > $S; p=$(cat $S); t0=$(date +%s)
while true; do n=$(wc -l < $L); if tail -n +$((p+1)) $L | grep -qE "^-- end|^QUEUE"; then break; fi; [ $(( $(date +%s) - t0 )) -gt ${1:-225} ] && break; sleep 4; done
tail -n +$((p+1)) $L | grep -vE "still running|^$" | cut -c1-${2:-330}; echo $n > $S
