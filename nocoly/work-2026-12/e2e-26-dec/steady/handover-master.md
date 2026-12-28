# Handover master, 28 Dec (work paused by the owner)
Steady, 10 of 18: 01 02 03 04 05 06 09 11 13 18.
Passed once, one more right repeat needed: 07, 08, 10, 12 (all steps passed in round 4.1; 4.2 was stopped before them).
Not proved: 14, 15, 16, 17 (two right repeats each), left until E2E-MASTER-B9 was repaired (live since 28 Dec 13:29).

## Scripts changed and not proved by any repeat
- 14: the view All is hidden on purpose (check + text in flows/master.json step 1); Contacts page: Deck.go before search; step 9: a shop without terminal offers New Terminal.
- 15: step 4 counts On Hand from the figure before the own receipt (was fixed 10; the product of flow 02 is shared).
- 17: a grouped list shows "Total 261" without "row(s)" (Analytic Accounts).
- 03, 04, 05, 07, 08, 10, 11, 12: changes proved (or script unchanged); 10 and 12 also use async process calls.

## Causes and notes not written elsewhere
- execFileSync of said.py/hist.py in a script blocks the browser; again.py's /poll (30 s) then says "browser did not answer" and kills it. In lib/again.py: use a longer poll timeout.
- The same left four till sessions of TEST 26DEC MASTER x2..x3b tills open; closed and tills set inactive by hand on 28 Dec.
- 10 must run in a round where 01 and 09 have run, or the search for the rows to tick finds more than one page.
- 16 in round 4.1 (both tries, before B9, script unchanged): steps 2, 4, 6, 7 failed or errored (deck locators not found); not analysed. Two failed payment runs showed for PZKGLD/2026/00090 (Finance workflows 6ac47926a7d6780599905412, 6b2dbc23fde3866cd887f711); not checked whether it is a record of this flow.
- 14 to 17 go last; 12 before 14.

## Next command
./again.py masterk E2E-MASTER-07 E2E-MASTER-08 E2E-MASTER-10 E2E-MASTER-12 E2E-MASTER-14 E2E-MASTER-15 E2E-MASTER-16 E2E-MASTER-17 --round 4.2 </dev/null ; ./wait.py masterk 4.2 (background); then 14 15 16 17 again in --round 4.3
