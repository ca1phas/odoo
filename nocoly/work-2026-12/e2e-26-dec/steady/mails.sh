#!/bin/bash
# E-mails, signature and e-invoices (E2E-NEW-31 to 38) once more by machine, in round 5, one flow after the other.
#   steady/mails.sh check      looks only: the own address is known, the trial system of the tax office is set, what this round has sent already. Sends nothing
#   steady/mails.sh            the run: 16 e-mails, all to the owner's own address (each kind once), and 7 documents to the TRIAL system of the tax office; no Stripe, no other address. About 70 minutes, up to 110 on a busy computer
#   PERSON=1 steady/mails.sh   the same, but E2E-NEW-31 stops before step 6 (the customer signs by the link) and leaves that to a person
#   steady/mails.sh signed     the second half of E2E-NEW-31 (steps 6 to 12) after a person has signed; needed with PERSON=1, or when step 6 says that the machine could not store the drawing
#   FLOWS="E2E-NEW-33" steady/mails.sh   only this one
# A flow sends for real only while its name stands in steady/mails.live (steady/live.js) and only in its first run of the round. Started again, a flow goes on in the same run: what was sent is not sent twice.
# Log: steady/mails.log; the mails (flow, minute, subject, attachment) are added to mails.jsonl, never the address.
cd "$(dirname "$0")/.." || exit 1; TAG=extra5m; RND=${RND:-5}; LOGF=steady/mails.log; WORD=${1:-run}; say(){ echo "$(TZ=Asia/Kuala_Lumpur date +%H:%M) $*" | tee -a $LOGF; }
sent(){ python3 - $RND <<'P'
import json,os,sys
B=sum(1 for _ in open('mails.jsonl')) if os.path.exists('mails.jsonl') else 0; p='steady/mails.before'; n=int(open(p).read()) if os.path.exists(p) else B
L=[json.loads(l) for l in open('mails.jsonl')][n:] if B else []; print(f'mails of this round: {len(L)}'); [print('  ',x['flow'],'step',x['step'],x['at'],'|',x['subject'],'|',x.get('attachment') or 'no attachment') for x in L]
P
}
play(){ echo "$RND $1" > steady/mails.live; local same=; [ -f rounds/$RND/state/$1.json ] && same=--same; python3 -u steady/play.py $TAG $1 --round $RND $same --tries 2 ${2:-} ${3:-} 2>&1 | tee -a $LOGF; local r=${PIPESTATUS[0]}; rm -f steady/mails.live; return $r; }
trap 'rm -f steady/mails.live' EXIT; trap 'exit 1' INT TERM HUP
python3 -c "import json;m=json.load(open('own.json'))['mail'];assert m.count('@')==1 and ',' not in m and ';' not in m and ' ' not in m" || { echo "NOT STARTED: own.json does not hold exactly one address"; exit 1; }
case $WORD in
 check) echo "const r = await api.find('Companies', '', ['MyInvois mode', 'Send on Confirm'], {pageSize: 5}); log('MODE ' + r.map(x => x['MyInvois mode'] + ', Send on Confirm ' + x['Send on Confirm']).join(' ; '));" | timeout 200 python3 -u steady/play.py $TAG --look | grep MODE; ./t $TAG --quit >/dev/null 2>&1
  for i in 1 2 3 4 5 6 7 8; do f=rounds/$RND/state/E2E-NEW-3$i.json; [ -f $f ] && echo "E2E-NEW-3$i: has a run in round $RND already, it would be gone on with"; done; sent; exit 0;;
 signed) [ -f rounds/$RND/state/E2E-NEW-31.json ] || { echo "E2E-NEW-31 has no first half in round $RND"; exit 1; }; say "second half of E2E-NEW-31"; play E2E-NEW-31; R=$?; sent | tee -a $LOGF; exit $R;;
 run) ;; *) sed -n 2,10p $0; exit 1;; esac
[ -f steady/mails.before ] || (wc -l < mails.jsonl) > steady/mails.before 2>/dev/null; GOOD=0; ALL=0; WAIT=
for F in ${FLOWS:-E2E-NEW-31 E2E-NEW-33 E2E-NEW-32 E2E-NEW-37 E2E-NEW-38 E2E-NEW-34 E2E-NEW-35 E2E-NEW-36}; do ALL=$((ALL+1))
  if [ $F = E2E-NEW-31 ] && [ -n "$PERSON" ]; then play $F --upto 5; WAIT=1; continue; fi
  play $F && GOOD=$((GOOD+1)); [ $F = E2E-NEW-31 ] && grep -q "A PERSON HAS TO SIGN" $LOGF && [ -z "$(python3 -c "
import sys; sys.path.insert(0,'steady'); import play as P; g=P.results('extra','$RND','$F')[1]; print('yes' if (g.get(6) or {}).get('result')=='pass' else '')")" ] && WAIT=1
done
sent | tee -a $LOGF; say "$GOOD of $ALL flows right"; [ -n "$WAIT" ] && say "WAITS FOR A PERSON: E2E-NEW-31 step 6. Open the order (reference: signed quotation) or the first e-mail, follow the signing link, draw, type a name, press Accept & Sign. Then: steady/mails.sh signed"
[ $GOOD = $ALL ]
