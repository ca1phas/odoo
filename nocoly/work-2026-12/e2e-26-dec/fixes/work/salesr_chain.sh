#!/bin/bash
# runs flows one after the other in one browser at a time:  salesr_chain.sh "<tag> <FLOW> [options]" …      log: tmp/salesr/chain.log
cd /tmp/claude-0/s/540252497051/scratchpad/uft; L=tmp/salesr/chain.log
for j in "$@"; do set -- $j; tag=$1; echo "== $j $(date +%H:%M)" >> $L
  if [ -n "$2" ]; then ./t $tag "${@:2}" -s 200 </dev/null > tmp/salesr/chain.one 2>&1; cat tmp/salesr/chain.one >> $L; else echo "still running" > tmp/salesr/chain.one; fi
  while grep -q "still running" tmp/salesr/chain.one; do ./t $tag --wait -s 200 </dev/null > tmp/salesr/chain.one 2>&1; cat tmp/salesr/chain.one >> $L; done
  ./t $tag --quit </dev/null >> $L 2>&1
done; echo "END $(date +%H:%M)" >> $L; grep -E "^== |^E2E-.* run |^END| fail " $L | cut -c1-400
