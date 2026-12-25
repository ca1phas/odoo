#!/bin/bash
# only what was corrected: menus without closed lists, the CRM record, My Tasks
cd /tmp/claude-0/s/904649822862/scratchpad/uat
r(){ n=$(echo "$1" | tr ' /' '__'); timeout 118 python3 ../nav/asrole.py "$@" > "../nav/real/two_$n.txt" 2>&1; }
r "Employee" "Employees" "Time Off" "Employees"
r "Salesperson - Personal Pipeline" "CRM" "CRM"
r "Project User" "Project" "Project"
r "CEO" "CRM" "CRM" "Project" "Employees"
echo finished > ../nav/real/two_finished.txt
