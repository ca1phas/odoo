# EMS user-flow test - paused 24 Dec 2026, 18:33 app time (the user's word: stop for now, they will say when to go on)

Request: split EMS into modules; one agent per module writes end-to-end user flows as a complete set of tests; test each flow; say which are satisfied, partly, or have a bug. Find and explain, fix nothing.

| Module | Flows | Steps run | Go on with |
|---|---|---|---|
| crm | 14 | 52 of 127 | CRM-06 step 5 |
| sales | 17 | 27 of 155 | SALES-03 step 12 |
| pos | 17 | 19 of 135 | POS-02 step 10 (no till session opened yet) |
| purchase | 14 | 45 of 134 | PUR-05 step 4 |
| wms | 24 | 22 of 234 | WMS-03 |
| mrp | 16 | 40 of 138 | MRP-05 step 6 |
| service | 18 | 54 of 157 | SVC-07 |
| finance | 22 | 34 of 193 | FIN-04 step 3 |
| hr | 18 | 33 of 180 | HR-04 step 6 |
| project | 15 | 49 of 138 | PRJ-05 step 10 |
| master | 16 | 27 of 139 | MASTER-04 |

191 flows, 1,730 steps; 402 run, 50 failed. Failures are first findings, not checked a second time yet.

Go on, same machine: message each agent by its module name; first check whether the step after the last logged one was already done in the app.
New machine: unpack this, pip install hap-cli, log in as the memory says, run snap.py and build_modules.py, start one agent per module with GUIDE.md and its flows, results and verdicts.
After the runs: check every bug a second time; compare with before.json (17:05) that only TEST UAT records were touched; archive the wms warehouse Main; result page, notes, pull request.

Confirmed, not changed: Contacts rule "A company with contacts stays on top" 6b2c902a60452c88e55990f3 refuses every contact that has a Company; condition 2 names the tab 6aa8a452f363582dd37a50e8 (type 52), meant was the relation 6aa8a452f363582dd37a50dc (type 29).
UBW/INT/02485: empty draft transfer made by the wms agent by mistake at 17:12; may be cancelled, check whether it was.
