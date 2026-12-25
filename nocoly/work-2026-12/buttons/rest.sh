#!/bin/bash
# rest.sh <part 0-2>: sets order and menus on every third worksheet of rest.txt
cd /tmp/claude-0/s/904649822862/scratchpad/buttons; mapfile -t L < rest.txt; W=(); for i in "${!L[@]}"; do [ $((i % 3)) -eq "$1" ] && W+=("${L[$i]}"); done; python3 groups_apply.py set "${W[@]}" > rest_$1.log 2>&1; echo "finished $?" >> rest_$1.log
