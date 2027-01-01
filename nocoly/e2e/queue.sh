#!/bin/bash
# Works through the waiting runs, oldest first, one at a time. Started by run.sh; a run goes on even when the one who asked for it has gone.
cd "$(dirname "$0")" || exit 1; mkdir -p results/queue
exec 8>results/queue/.worker; flock -n 8 || exit 0                                       # one worker is enough
idle=0
while [ $idle -lt 600 ]; do
  job=$(ls results/queue/*.job 2>/dev/null | sort | head -1)
  if [ -z "$job" ]; then sleep 1; idle=$((idle+1)); continue; fi
  idle=0; mapfile -d '' -t a < "$job"; part=${a[0]}; where="tests/$part"; [ "$part" = all ] && where=""; mv "$job" "${job%.job}.running"
  exec 9>.role-lock; flock 9
  PART=$part timeout -k 60 ${RUN_LIMIT:-21600} npx playwright test $where "${a[@]:1}" 8>&- 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > "results/$part.log"; code=${PIPESTATUS[0]}
  flock -u 9; echo "$code" > "${job%.job}.code"; rm -f "${job%.job}.running"
done
