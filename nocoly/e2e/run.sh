#!/bin/bash
# One browser run at a time, for everybody on this machine: role debug switches the whole account.
#   ./run.sh crm                 all tests of a module        ./run.sh crm -g "CRM-0[3-5]"      some of them
#   ./run.sh all                 everything                   ./run.sh crm --repeat-each=3 -g CRM-04
cd "$(dirname "$0")" || exit 1
part=$1; shift; where="tests/$part"; [ "$part" = all ] && where=""
exec 9>.role-lock; flock 9
echo "started $(TZ=Asia/Kuala_Lumpur date +%H:%M:%S)"
PART=$part npx playwright test $where "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > "results/$part.log"; code=${PIPESTATUS[0]}
node report/short.js "results/$part.json"; exit $code
