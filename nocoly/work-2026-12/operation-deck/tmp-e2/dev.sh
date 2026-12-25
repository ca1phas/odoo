#!/bin/bash
# the development build through check.mjs: React's warnings count as faults
cd /tmp/claude-0/s/904649822862/scratchpad/deck/plugin; O=/tmp/claude-0/s/904649822862/scratchpad/deck/tmp-e2/dev-check.txt; : > $O
one() { echo "== $*" >> $O; timeout 590 node tools/check.mjs --daemon 9328 "$@" 2>&1 | cut -c1-600 | grep -v '^ok\|^slow\|^empty\|^$' >> $O; }
one --module project; one --module crm; one --module maintenance; one --module recruitment; one --module contacts; one --module employees
one --module purchase --action rfqs; one --module inventory --action overview; one --module inventory --action physical; one --module inventory --action transfers; one --module invoicing --action dashboard; one --module invoicing --action invoices; one --module invoicing --action profitAndLoss; one --module expenses --action myExpenses; one --module timeoff --action dashboard; one --module timeoff --action overview; one --module sales --action quotations; one --module manufacturing --action overview; one --module manufacturing --action orders; one --module fleet --action vehicles; one --module repairs --action orders
echo finished >> $O
