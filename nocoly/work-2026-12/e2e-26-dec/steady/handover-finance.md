# Finance: handover, 28 December 2026, 14:55 (replaces my note of 14:35, which called too many scripts checked and asked for two repeats of 06 and 08)
- **Steady (last two repeats right), 14 of 22:** E2E-FIN-01, 03, 05, 07, 09, 11, 12, 13, 14, 15, 16, 20, 21, 22. Of these only 07, 11 and 14 were right with the script as it stands now.
- **One more right repeat:** 02, 04, 06, 08, 10, 17, 18 (06 and 08 were right once in round 4.0, after the repairs of E2E-FIN-B11, B12, B13). **Two more:** 19; its last try was wrong at step 1 by a slip of my script, corrected 14:26, and I stopped that try after step 2.
- My repeat (tag `financek`) was still waiting for a free place at 14:55: none of its flows had begun.
## Scripts that no repeat has proved in their present form
- 19: checks rewritten (every figure of the page against the records; what others wrote is named record by record). 09: amounts with some sen of the repeat itself, list searched by the statement, makes a statement 1 if the journal has none.
- 02, 04, 12, 13: the Pay window is opened again when it proposes no amount yet. 04, 15: a payment comes to rest before Confirm.
- 01, 03, 05, 16, 20, 21, 22: only the general lines that all 22 scripts have since 12:10. These lines worked in 06, 07, 08, 10, 11, 14, 17, 18.
- General lines: pickers up to 60 s, buttons 20 s; waits for a value of the app up to 90 s; more script time for long steps; a step that ended only with a time limit of the browser is done once more, and its result says so.
## Changed outside the scripts (originals in `fink/before/`)
- `lib/api.js`: new `api.every` (all pages; 19 needs it). `lib/kit.js`: a step is done once more on a new page when the browser page died, twice in a flow at most; tried with a stand-in only, not in a real crash.
- `flows/finance.json`, texts: 08 steps 2, 5, 8; 09 and 17 start; 18 steps 2, 3, 7, 8.
## Causes that stand nowhere else
- 04 step 1: Pay proposes no amount until the app has written *Amount to Pay*, once 30 s after posting. 17 step 5: *Validate* shows only when the bank transaction has its journal entry, 3 s after the proposal.
- 18 step 8: the app is right; somebody booked 30.00 in the year 1999, so the report of earlier years now starts in 1900.
- 19 step 1: *Total (MYR)* is empty on documents posted before 23 December; the month charts add up journal items up to today; two transactions of 15 December without a journal entry count on the dashboard but stand in *Needs Attention*, not in *To Reconcile*.
- 02 step 1 and 06 step 7 in round 4.1: time limits of the browser on the overloaded computer. 06 step 3 was E2E-FIN-B13.
- **Not stored as a finding yet:** Invoices › view *Posted, items differ* names invoices in a foreign currency whose entries are right (6 seen): the field *Journal items differ* compares the items in ringgit with the *Total* in the foreign currency.
- Left in the app: test records only, among them four payments of 1.01 to 1.04 ("TEST 26DEC FIN race …", bank journal of round 3) and what the stopped tries of 06 and 19 had made.
## Next command (then `./wait.py financek 4.1` in the background)
`./again.py financek E2E-FIN-19 E2E-FIN-09 E2E-FIN-02 E2E-FIN-04 E2E-FIN-06 E2E-FIN-08 E2E-FIN-10 E2E-FIN-17 E2E-FIN-18 E2E-FIN-12 E2E-FIN-13 E2E-FIN-15 E2E-FIN-19 --round 4.1 --all </dev/null`
