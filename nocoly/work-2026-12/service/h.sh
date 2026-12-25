#!/bin/bash
# failed and stopped runs since $1 for the module and the worksheets its flows write to
cd /tmp/claude-0/s/904649822862/scratchpad/uat
./hist.py --since "$1" --module service | cut -c1-330
./hist.py --since "$1" --ws "Transfer,Stock Moves,Stock Move Lines,Stock,Invoices,Invoice Lines,Journal Items,Orders,Order Lines,Employees,Products,Product Variants,Contacts,Departments" | cut -c1-330
