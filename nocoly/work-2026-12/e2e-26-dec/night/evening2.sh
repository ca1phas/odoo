#!/bin/bash
# The evening half of the night flows once more, by script only.   evening2.sh <tag> <FLOW> …
cd "$(dirname "$0")/.."; T=$1; shift
for F in "$@"; do ./t $T $F --rerun -s 235 </dev/null > night/$F.evening2.log 2>&1; for i in 1 2 3 4 5 6; do grep -q "still running" <(tail -2 night/$F.evening2.log) || break; ./t $T --wait -s 235 </dev/null >> night/$F.evening2.log 2>&1; done
python3 - $T $F <<'P'
import json,sys
R=[json.loads(l) for l in open(f'results/{sys.argv[1]}.jsonl')]; R=[x for x in R if x['flow']==sys.argv[2]]; r=max(x['run'] for x in R); print(sys.argv[2],'run',r,' '.join(f"{x['no']}{x['result'][0]}" for x in R if x['run']==r),'|',[(x['no'],str(x.get('seen'))[:140]) for x in R if x['run']==r and x['result'] in('fail','error')][:2])
P
done; ./t $T --quit </dev/null >/dev/null 2>&1
