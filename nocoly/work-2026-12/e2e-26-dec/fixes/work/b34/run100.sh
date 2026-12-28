#!/bin/bash
# run100.sh <lines>: a quotation, confirmed ten seconds later, watched until it is reserved
cd /tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34
python3 -W ignore mk.py $1 | tail -1; read N ID < <(python3 -c "import json;x=json.load(open('orders.json'))[-1];print(x[0],x[1])"); sleep ${2:-10}; ./confirm.sh $ID; date -u +%T
python3 -W ignore watch.py $N 25 > watch_$N.txt 2>&1; python3 -W ignore times.py "2026-12-28 10:00:00" 1 $N
