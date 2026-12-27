#!/bin/bash
# runs the flows of tmp/salesr/queue.txt one after the other ("<tag> <FLOW> [options]" a line; lines may be added while it runs); one browser at a time.   log: tmp/salesr/chain.log   stop: touch tmp/salesr/stop
cd /tmp/claude-0/s/540252497051/scratchpad/uft; L=tmp/salesr/chain.log; Q=tmp/salesr/queue.txt; ONE=tmp/salesr/chain.one; last=""
while true; do
  [ -f tmp/salesr/stop ] && { rm tmp/salesr/stop; break; }
  j=$(head -1 $Q 2>/dev/null); if [ -z "$j" ]; then sleep 5; n=$((n+1)); [ "$n" -gt 720 ] && break; continue; fi; n=0; sed -i 1d $Q; set -- $j; tag=$1
  if [ -n "$last" ] && [ "$last" != "$tag" ]; then ./t $last --quit </dev/null >> $L 2>&1; fi; last=$tag
  echo "== $j $(date +%H:%M)" >> $L; ./t $tag "${@:2}" -s 200 </dev/null > $ONE 2>&1; cat $ONE >> $L
  while grep -q "still running" $ONE; do ./t $tag --wait -s 200 </dev/null > $ONE 2>&1; grep -v "still running" $ONE >> $L; done
  echo "-- end $j $(date +%H:%M)" >> $L
done; [ -n "$last" ] && ./t $last --quit </dev/null >> $L 2>&1; echo "QUEUE STOPPED $(date +%H:%M)" >> $L
