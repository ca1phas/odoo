#!/bin/bash
# The four company switches (E2E-NEW-25, 26, 28, 27) by machine in round 5, alone, one after the other; every setting is put back at the end, also when a flow stops half way or this script is ended.
#   steady/switches.sh dry            reads the settings, stores them, compares; nothing is changed, nothing is run
#   steady/switches.sh                the real run: about 45 minutes. Only between 21:00 and 07:00 app time (FORCE=1 goes round that)
#   steady/switches.sh restore        puts the four settings back to steady/switches.before.json and says what differs (by hand, if ever needed)
#   FLOWS="E2E-NEW-26" steady/switches.sh   only this one
#   TRIAL=1 steady/switches.sh        tries this script by day: nothing is changed, a pause stands in for the flows, and the places of the others are left alone
# While it runs it holds every place of the repeats (steady/.place*), so nobody else repeats a flow; it waits up to 60 minutes until the repeats that run have ended. Nothing on Companies but the four settings is ever written (lib/company.js lets one field through).
# A second process (the guard) puts the settings back when this one is killed without a chance to do it. Log: steady/switches.log. If a setting is not back: steady/SWITCHES-NOT-BACK.txt.
cd "$(dirname "$0")/.." || exit 1; TAG=extra5s; WORD=${1:-run}; LOGF=steady/switches.log; RND=${RND:-5}; say(){ echo "$(TZ=Asia/Kuala_Lumpur date +%H:%M) $*" | tee -a $LOGF; }
js(){ (echo "const WHAT = '$1';"; cat steady/switches.js) | timeout 330 python3 -u steady/play.py $TAG --look 2>&1; }          # one reading, or the putting back, in a fresh browser of this tag; a STOP file does not hinder it
# up to three tries, each in a fresh browser
sure(){ for i in 1 2 3; do O=$(js $1); L=$(echo "$O" | grep -E "^(KEPT|RIGHT|WRONG) " | tail -1); [ -n "$L" ] && [ "${L%% *}" != WRONG ] && { say "$L"; return 0; }; say "try $i ($1): ${L:-$(echo "$O" | tail -2 | cut -c1-300)}"; sleep 5; done; return 1; }
put_back(){
  say "puts the settings back"; if sure restore; then rm -f steady/SWITCHES-NOT-BACK.txt; echo back > steady/switches.state; echo "$L" | grep -q '"other":\[\]' || say "!!! ANOTHER FIELD OF THE COMPANY DIFFERS FROM BEFORE (not changed by this script): $(echo "$L" | sed 's/.*"other"://')"; ./t $TAG --quit >/dev/null 2>&1; return 0; fi
  { echo "A SETTING OF THE COMPANY IS NOT BACK. By hand: EMS > Settings > Companies > NOCOLY SDN. BHD., as before the test:"; cat steady/switches.before.json; echo; echo "or: steady/switches.sh restore"; } | tee steady/SWITCHES-NOT-BACK.txt | tee -a $LOGF; ./t $TAG --quit >/dev/null 2>&1; return 1; }
free(){ eval "exec 8>&- $(seq -f '%g>&-' -s ' ' 20 39)"; exec "$@"; }          # a child without the locks of this script: they end with this script, not with the child
case $WORD in
 dry) sure keep && sure check; R=$?; ./t $TAG --quit >/dev/null 2>&1; [ $R = 0 ] && echo "dry run right: read, stored, compared, nothing changed" || echo "DRY RUN WRONG"; exit $R;;
 restore) [ -f steady/switches.before.json ] || { echo "nothing was stored"; exit 1; }; put_back; exit $?;;
 guard) while kill -0 $2 2>/dev/null; do sleep 5; done; grep -q "^running" steady/switches.state 2>/dev/null && { say "the run was killed: the guard puts back"; pkill -f "steady/play.py $TAG "; ./t $TAG --quit >/dev/null 2>&1; put_back; }; exit;;
 run) ;; *) sed -n 2,9p $0; exit 1;; esac
H=$((10#$(TZ=Asia/Kuala_Lumpur date +%H%M))); if [ $H -gt 700 ] && [ $H -lt 2100 ] && [ -z "$FORCE$TRIAL" ]; then echo "NOT STARTED: it is $H app time; the switches change the company for everybody and run only between 2100 and 0700"; exit 1; fi
exec 8>>steady/.switches.lock; flock -n 8 || { echo "NOT STARTED: the switches run already"; exit 1; }
say "waits until every other repeat has ended"; T0=$(date +%s); [ -z "$TRIAL" ] && for i in $(seq 0 19); do eval "exec $((i+20))>steady/.place$i"; W=$((3600-$(date +%s)+T0)); flock -w $((W>1?W:1)) $((i+20)) || { say "NOT STARTED: a repeat still runs after 60 minutes (place $i)"; exit 1; }; done
O=$(pgrep -fa "lib/daemon.js" | grep -v " $TAG " | awk '{print $4}' | tr '\n' ' '); [ -n "$O" ] && say "other browsers are open (nobody may sell or buy with them now): $O"
sure keep || { say "NOT STARTED: the settings could not be read"; exit 1; }
echo "$L" | grep -q '"Purchase Approval Minimum Amount":"","Sales Credit Limit":"off","Lock Confirmed Purchases":"off","Lock Confirmed Sales":"off"' || { say "NOT STARTED: a switch is on already, somebody uses it"; ./t $TAG --quit >/dev/null 2>&1; exit 1; }
echo "running $$" > steady/switches.state; ( free setsid nohup "$0" guard $$ ) >/dev/null 2>&1 &
PLAY=; ended(){ trap - EXIT INT TERM HUP; pkill -f "steady/play.py $TAG "; ./t $TAG --quit >/dev/null 2>&1; put_back; R=$?; say "the switches have ended: $GOOD flows right; settings $([ $R = 0 ] && echo back || echo 'NOT BACK')"; [ $R = 0 ] && [ "$GOOD" = "$ALL" ]; exit $?; }
GOOD=0; ALL=$(echo ${FLOWS:-1 2 3 4} | wc -w); trap ended EXIT; trap 'say "ended from outside"; exit 1' INT TERM HUP
for F in ${FLOWS:-E2E-NEW-25 E2E-NEW-26 E2E-NEW-28 E2E-NEW-27}; do
  if [ -n "$TRIAL" ]; then ( free sleep 45 ) & PLAY=$!; else ( free python3 -u steady/play.py $TAG $F --round $RND --no-place --tries 2 ) > steady/switches.$F.log 2>&1 & PLAY=$!; fi; wait $PLAY; R=$?; PLAY=; [ -z "$TRIAL" ] && tee -a $LOGF < steady/switches.$F.log; [ $R = 0 ] && GOOD=$((GOOD+1))
  sure check || { say "$F left a setting changed"; sure restore || break; }
done
