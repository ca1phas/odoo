# service: flows that are not steady yet


## E2E-SVC-01 Open the workshop: customer, parts, labour and first stock
script `tests/service/E2E-SVC-01.js`, 8 steps, 2 repeats
- step 7: 12-26 15:14 2:fail 12-28 03:54 3:pass
  last wrong: Parts does not offer Repair labour: ["TEST 26DEC SVC x2 Repair labour"] (wanted true)

## E2E-SVC-02 A customer's machine: taken in, repaired, invoiced, paid, handed back
script `tests/service/E2E-SVC-02.js`, 10 steps, 2 repeats
- step 9: 12-26 15:23 2:fail 12-28 04:00 3:pass
  last wrong: Status: Waiting (wanted Ready)

## E2E-SVC-06 A part is missing: order it, receive it in two lots, finish the repair
script `tests/service/E2E-SVC-06.js`, 9 steps, 4 repeats
- step 3: 12-27 15:06 2:fail 12-27 15:36 2.1:pass 12-27 15:36 2.2:pass 12-28 04:28 3:pass
  last wrong: Parts Availability: Available (wanted Not available); Missing Parts names the heating element with 3:  (wanted true)

## E2E-SVC-07 Sold machine comes back under warranty: returned, repaired free of charge, given back
script `tests/service/E2E-SVC-07.js`, 13 steps, 4 repeats
- step 1: 12-27 16:10 2:pass 12-27 17:50 2.4:error 12-27 17:56 2.4:pass 12-28 04:35 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetFilterRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 2: 12-27 16:10 2:pass 12-27 17:50 2.4:blocked 12-27 17:58 2.4:pass 12-28 04:36 3:pass
  last wrong: "delivery" is missing: the step that makes it did not work
- step 3: 12-27 16:11 2:pass 12-27 17:50 2.4:blocked 12-27 17:59 2.4:pass 12-28 04:37 3:pass
  last wrong: "ret" is missing: the step that makes it did not work
- step 4: 12-27 16:12 2:pass 12-27 17:50 2.4:blocked 12-27 17:59 2.4:pass 12-28 04:37 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 5: 12-27 16:12 2:pass 12-27 17:50 2.4:blocked 12-27 17:59 2.4:pass 12-28 04:38 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 6: 12-27 16:13 2:pass 12-27 17:50 2.4:blocked 12-27 18:00 2.4:pass 12-28 04:38 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 7: 12-27 16:13 2:pass 12-27 17:50 2.4:blocked 12-27 18:00 2.4:pass 12-28 04:38 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 8: 12-27 16:14 2:pass 12-27 17:50 2.4:blocked 12-27 18:01 2.4:pass 12-28 04:39 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 9: 12-27 16:14 2:pass 12-27 17:51 2.4:fail 12-27 18:01 2.4:pass 12-28 04:39 3:pass
  last wrong: pump in WH/Stock: 35 (wanted 34); valve in WH/Stock: 42 (wanted 43); pump in scrap: 2 (wanted 3)
- step 10: 12-27 16:14 2:pass 12-27 17:51 2.4:blocked 12-27 18:01 2.4:pass 12-28 04:40 3:pass
  last wrong: "quote" is missing: the step that makes it did not work
- step 11: 12-27 16:15 2:pass 12-27 17:51 2.4:blocked 12-27 18:03 2.4:pass 12-28 04:40 3:pass
  last wrong: "ret" is missing: the step that makes it did not work
- step 13: 12-27 16:17 2:pass 12-27 17:54 2.4:blocked 12-27 18:05 2.4:pass 12-28 04:43 3:pass
  last wrong: "repair" is missing: the step that makes it did not work

## E2E-SVC-08 The customer says no, and comes back a week later
script `tests/service/E2E-SVC-08.js`, 9 steps, 4 repeats
- step 1: 12-27 16:19 2:pass 12-27 18:10 2.4:pass 12-28 04:43 3:error 12-28 04:46 3:pass
  last wrong: "Customer" is not on this form now (hidden or on a closed tab)
- step 2: 12-27 16:20 2:pass 12-27 18:10 2.4:pass 12-28 04:43 3:blocked 12-28 04:47 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 3: 12-27 16:20 2:pass 12-27 18:10 2.4:pass 12-28 04:43 3:blocked 12-28 04:47 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 4: 12-27 16:20 2:pass 12-27 18:11 2.4:pass 12-28 04:43 3:blocked 12-28 04:47 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 5: 12-27 16:20 2:pass 12-27 18:11 2.4:pass 12-28 04:43 3:blocked 12-28 04:48 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 6: 12-27 16:21 2:pass 12-27 18:12 2.4:pass 12-28 04:43 3:blocked 12-28 04:48 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 7: 12-27 16:21 2:pass 12-27 18:12 2.4:pass 12-28 04:43 3:blocked 12-28 04:49 3:pass
  last wrong: "repair" is missing: the step that makes it did not work
- step 8: 12-27 16:22 2:pass 12-27 18:13 2.4:pass 12-28 04:43 3:blocked 12-28 04:49 3:pass
  last wrong: "quote" is missing: the step that makes it did not work

## E2E-SVC-09 Invoice straight from the repair: what is refused, a wrong draft, a credit, a late quotation
script `tests/service/E2E-SVC-09.js`, 10 steps, 4 repeats
- step 2: 12-27 16:31 2:fail 12-27 16:44 2:fail 12-28 04:58 3:fail 12-28 05:11 3:fail
  last wrong: the repair is closed: off (wanted true)

## E2E-SVC-18 What does a car really cost: one year of a car on the page Fleet Costs
script `tests/service/E2E-SVC-18.js`, 13 steps, 2 repeats
- step 13: 12-27 17:23 2:looked 12-28 06:14 3:looked
  last wrong: judged by the eye in the first test, not repeated

## E2E-SVC-19 A car is sold, and the wrong car is brought back
script `tests/service/E2E-SVC-19.js`, 10 steps, 4 repeats
- step 7: 12-27 17:30 2:fail 12-27 17:38 2:fail 12-28 06:20 3:fail 12-28 06:28 3:fail
  last wrong: the car on the page Fleet Costs: undefined (wanted 160)
