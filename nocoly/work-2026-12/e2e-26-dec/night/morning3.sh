#!/bin/bash
# The morning half of the night flows, on the day after night/evening3.sh, from 09:00 app time (01:00 UTC) on; about 10 minutes.      night/morning3.sh [round]
# Started earlier it waits until 09:00. Started on another day every step says so (blocked) and nothing is counted as right.
cd "$(dirname "$0")/.." || exit 1; RND=${1:-5}; H=$(TZ=Asia/Kuala_Lumpur date +%H%M); H=$((10#$H))
if [ $H -lt 900 ]; then S=$(( $(TZ=Asia/Kuala_Lumpur date -d '09:01' +%s) - $(date +%s) )); echo "waits $((S/60)) minutes until 09:01"; sleep $S; fi
python3 night/half.py extra5a morning E2E-NEW-01 E2E-NEW-02 E2E-NEW-03 E2E-NEW-04 --round $RND > night/morning3.a.log 2>&1 & A=$!
python3 night/half.py extra5b morning E2E-NEW-05 E2E-NEW-06 E2E-NEW-07 --round $RND > night/morning3.b.log 2>&1 & B=$!
wait $A; a=$?; wait $B; b=$?; grep -h "^..:.. " night/morning3.a.log night/morning3.b.log; echo "morning half: $((7-a-b)) of 7 flows right"; python3 steady/progress.py extra | sed -n 12p; [ $((a+b)) = 0 ]
