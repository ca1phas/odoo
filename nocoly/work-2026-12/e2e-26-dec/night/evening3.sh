#!/bin/bash
# The evening half of the night flows E2E-NEW-01 to 07, by machine, with new records, counted as a repeat of round 5.      night/evening3.sh [round]      (dry: night/evening3.sh check)
# Begin between 16:00 and 22:00 app time (08:00 to 14:00 UTC); it takes about 40 minutes in two browsers, up to 80 on a busy computer, and has to be over by 23:00: the first night job runs at 23:45.
# Logs: night/evening3.a.log (01 to 04) and night/evening3.b.log (05 to 07). The morning half: night/morning3.sh, on the next day from 09:00.
cd "$(dirname "$0")/.." || exit 1; RND=${1:-5}; H=$(TZ=Asia/Kuala_Lumpur date +%H%M); H=$((10#$H))
if [ "$RND" = check ]; then echo "app time $H; own round 5 state: $(ls rounds/5/state/E2E-NEW-0[1-7].json 2>/dev/null | wc -l) of 7 flows; free places: $(cat limits.json)"; for F in 1 2 3 4 5 6 7; do python3 - $F <<'P'
import sys; f=f'E2E-NEW-0{sys.argv[1]}'; t=open(f'tests/extra/{f}.js',encoding='utf-8').read().split('// ═══ part ')[1:]; print(f,len(t),'parts',[x.count('\nawait T.step(') for x in t],'steps')
P
done; exit 0; fi
if [ $H -lt 1600 ] || [ $H -gt 2200 ]; then echo "NOT STARTED: it is $H app time, the evening half begins between 1600 and 2200"; exit 1; fi
python3 night/half.py extra5a evening E2E-NEW-01 E2E-NEW-02 E2E-NEW-03 E2E-NEW-04 --round $RND > night/evening3.a.log 2>&1 & A=$!
python3 night/half.py extra5b evening E2E-NEW-05 E2E-NEW-06 E2E-NEW-07 --round $RND > night/evening3.b.log 2>&1 & B=$!
wait $A; a=$?; wait $B; b=$?; grep -h "^..:.. E2E\|half ended" night/evening3.a.log night/evening3.b.log; echo "evening half: $((7-a-b)) of 7 flows right"; [ $((a+b)) = 0 ]
