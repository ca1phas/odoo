#!/bin/bash
# One browser run at a time, first come first served: role debug switches the whole account.
#   ./run.sh crm                 all tests of a module        ./run.sh crm -g "CRM-0[3-5]"      some of them
#   ./run.sh all                 everything                   ./run.sh crm --repeat-each=3 -g CRM-04
# When this command is stopped while it waits, the run still takes place: see results/<module>.log and node report/short.js results/<module>.json
cd "$(dirname "$0")" || exit 1; mkdir -p results/queue
part=$1; me="results/queue/$(date +%s%N)-$part"; printf '%s\0' "$@" > "$me.tmp" && mv "$me.tmp" "$me.job"
setsid nohup ./queue.sh >/dev/null 2>&1 < /dev/null &
echo "waiting: $(($(ls results/queue/*.job 2>/dev/null | wc -l) - 1)) runs before this one"
until [ -f "$me.code" ]; do sleep 2; done
code=$(cat "$me.code"); rm -f "$me.code"; node report/short.js "results/$part.json"; exit "$code"
