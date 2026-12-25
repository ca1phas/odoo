#!/usr/bin/env bash
# id|result|cause|seen|rec,rec  per line
cd /tmp/claude-0/s/904649822862/scratchpad/uat; while IFS='|' read -r a b c d e; do python3 -c "
import json,sys
assert len(sys.argv[4])<=200,len(sys.argv[4])
print(json.dumps(dict(id='WMSB-'+sys.argv[1],result=sys.argv[2],cause_ok=sys.argv[3],seen=sys.argv[4],records=sys.argv[5].split(','))))" "$a" "$b" "$c" "$d" "$e" | python3 -W ignore recheck/wmsb_add.py; done
