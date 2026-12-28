# Handover: project, crm, purchase, hr (stopped on the owner's word, 28 Dec about 06:55 UTC)
Steady (progress.py): project 13/18, crm 14/15, purchase 16/18, hr 16/20. PRJ-01, CRM-03, CRM-08 became steady by one more repeat, no change.
Nothing written to steady/done.jsonl: no changed flow has been proved.

## Scripts changed, none proved by a repeat
- PRJ-08: own-mark search in the milestone list and My Updates; today's date instead of the fixed 26/12.
- CRM-09 step 1: reloads the Pipeline page if the new column is missing (cause not proved: the column appears in some runs only). Its 4.1 repeat ended with no result line.
- PUR-13 steps 4, 7: wait for Amount Due and for the Pay window's amount.
- PUR-18 steps 9, 11: Open requests compared with all RFQ and RFQ Sent records, not "+1" (others make requests).
- HR-05 step 11: the chart draws only cards in view, so it is walked sideways; By Department searched by own mark, Packing column scrolled to.
- HR-06 step 10: no word in the chart search (REPAIRS E2E-HR-B1); walked sideways; the third level is drawn to the right of its head. Reading tried on round 3 records.
- HR-19 step 7: cards are headed by the employee. Finding E2E-HR-B2 (cards without the type) no longer shows.
- HR-20 step 1: refused applications count too (the chart counted 16 = 10 going on + 3 hired + 3 refused; the script left refused out).
## Not changed
- PRJ-10: marked wrong after today's 4.1 repeat; not read. PRJ-11, PRJ-15: one more right repeat needed.
- PRJ-17: the double "New" row (E2E-PRJ-B9) is repaired since 14:20; needs two repeats.
## Next command (at most two at a time; wait with ./wait.py <tag> 4.1 in the background)
cd /tmp/claude-0/s/540252497051/scratchpad/uft && ./again.py projectk E2E-PRJ-08 E2E-PRJ-10 E2E-PRJ-11 E2E-PRJ-15 E2E-PRJ-17 --round 4.1 </dev/null ; ./again.py hrk E2E-HR-05 E2E-HR-06 E2E-HR-19 E2E-HR-20 --round 4.1 </dev/null
Then crmk E2E-CRM-09 and purchasek E2E-PUR-13 E2E-PUR-18, then all with --round 4.2.
