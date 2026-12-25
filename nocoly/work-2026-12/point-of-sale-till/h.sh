#!/bin/bash
# h.sh "<since>" : failed/stopped runs on POS and the worksheets a till writes to
cd /tmp/claude-0/s/904649822862/scratchpad/uat
./hist.py --since "$1" --module pos | cut -c1-330
./hist.py --since "$1" --ws "Transfer,Stock Moves,Stock Move Lines,Stock,Invoices,Invoice Lines,Journal Items,Payments,Products,Product Variants,Contacts,Journals,Chart of Accounts" | cut -c1-330 | head -${2:-25}
