#!/bin/bash
# the roles, one after the other, each with a clean browser; always switches back
cd /tmp/claude-0/s/904649822862/scratchpad/uat
r(){ n=$(echo "$1" | tr ' /' '__'); timeout 118 python3 ../nav/asrole.py "$@" > "../nav/real/run_$n${T}.txt" 2>&1; }
r "Employee" "Time Off" "Time Off" "Expenses" "Employees" "Maintenance"
r "Salesperson - Personal Pipeline" "CRM" "CRM" "Sales" "Contacts"
r "Project User" "Project" "Project" "Contacts"
r "Inventory User" "Inventory" "Inventory" "Repairs" "Contacts"
r "Accounting Read-only" "Invoicing" "Invoicing" "Expenses" "Contacts"
T=1 r "CEO" "Invoicing" "Invoicing" "CRM|Sales" "Purchase|Contacts" "Employees|Time Off"
T=2 r "CEO" "Point of Sale" "Inventory|Recruitment" "Manufacturing|Project" "Repairs|Maintenance|Fleet" "Expenses|Point of Sale"
r "POS Cashier" "Point of Sale" "Point of Sale" "Contacts"
echo finished > ../nav/real/run_finished.txt
