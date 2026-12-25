#!/bin/bash
# mv.sh <stock move rowid>... : rule and mark of operations
for r in "$@"; do hap --profile nocoly --json worksheet record get 6ac3228d6f62fbbb4fe6e613 $r | python3 -c "
import sys,json
t=json.load(sys.stdin)
def walk(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in ('orderpoint_id','x_alloc_from','state'): print(k, json.dumps(v,ensure_ascii=False)[:230], end=' | ')
            walk(v)
    elif isinstance(o,list): [walk(x) for x in o]
walk(t); print()"; done
