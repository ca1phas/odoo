#!/bin/bash
cd /tmp/claude-0/s/904649822862/scratchpad/deck/tmp-e2; rm -f c-*.log; for m in maintenance repairs fleet manufacturing; do ./check.sh $m > c-$m.log 2>&1; done; ./check.sh crm --action pipeline > c-crm.log 2>&1; ./check.sh project --action projectTasks > c-project.log 2>&1; echo done > c-all.log
