cd /tmp/claude-0/s/540252497051/scratchpad/uft; L=fixes/work/fy/chain.txt
t() { date -u -d '+8 hours' +%H:%M:%S; }
ends() { for i in $(seq 1 400); do o=$(python3 fixes/work/fy/again_fy.py $1 --round 4.0 --wait -s 200 </dev/null 2>&1 | tail -6); echo "$o" | grep -q "replay has ended\|nothing left\|STOP" && { echo "$o" | grep -E "E2E-|STOP|nothing" | cut -c1-420 >> $L; return; }; sleep 5; done; }

while pgrep -f "bash fixes/work/fy/chain2.sh" >/dev/null; do sleep 3; done; rm -f fixes/work/fy/chain.stop; while read tag flows; do [ -e fixes/work/fy/chain.stop ] && { echo "$(t) stopped" >> $L; exit; }; echo "$(t) $tag $flows" >> $L; python3 fixes/work/fy/again_fy.py $tag $flows --round 4.0 </dev/null >> fixes/work/fy/chain.log 2>&1; sleep 8; ends $tag; ./t $tag --quit >/dev/null 2>&1; done <<'Q'
projecty E2E-PRJ-17
wmsy E2E-WMS-11 E2E-WMS-04
mastery E2E-MASTER-15
hry E2E-HR-16
financey E2E-FIN-14 E2E-FIN-13
mastery E2E-MASTER-16 E2E-MASTER-14
projecty E2E-PRJ-06 E2E-PRJ-13 E2E-PRJ-07
financey E2E-FIN-12
Q
echo "$(t) end of the chain" >> $L
