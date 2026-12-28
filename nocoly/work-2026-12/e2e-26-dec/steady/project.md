# project: flows that are not steady yet


## E2E-PRJ-01 Get ready to sell, plan and record project work
script `tests/project/E2E-PRJ-01.js`, 10 steps, 3 repeats
- step 7: 12-27 16:55 2:error 12-27 17:01 2:error 12-28 03:54 3:pass
  last wrong: "Project" does not offer "TEST 26DEC MASTER r2 deck project". It offers: No matching results Project

## E2E-PRJ-04 Consulting sold by the hour: from the quotation to the paid invoice
script `tests/project/E2E-PRJ-04.js`, 12 steps, 4 repeats
- step 1: 12-27 17:31 2:error 12-27 17:33 2:error 12-27 20:46 2.5:pass 12-28 04:13 3:pass
  last wrong: "Product" does not offer "TEST 26DEC PRJ x2b Consulting hour". It offers: No matching results New Variant
- step 2: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:46 2.5:pass 12-28 04:13 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 3: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:49 2.5:pass 12-28 04:15 3:pass
  last wrong: "project" is missing: the step that makes it did not work
- step 4: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:49 2.5:pass 12-28 04:15 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 5: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:49 2.5:pass 12-28 04:15 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 6: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:50 2.5:pass 12-28 04:16 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 7: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:51 2.5:pass 12-28 04:17 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 8: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:51 2.5:pass 12-28 04:17 3:pass
  last wrong: "inv1" is missing: the step that makes it did not work
- step 9: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:52 2.5:pass 12-28 04:18 3:pass
  last wrong: "inv1" is missing: the step that makes it did not work
- step 10: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:53 2.5:pass 12-28 04:19 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 11: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:53 2.5:pass 12-28 04:19 3:pass
  last wrong: "project" is missing: the step that makes it did not work
- step 12: 12-27 17:31 2:blocked 12-27 17:33 2:blocked 12-27 20:53 2.5:pass 12-28 04:19 3:pass
  last wrong: "a" is missing: the step that makes it did not work

## E2E-PRJ-08 Milestones and the weekly status report
script `tests/project/E2E-PRJ-08.js`, 11 steps, 7 repeats
- step 2: 12-27 18:16 2:fail 12-27 19:20 2:fail 12-27 19:34 2:fail 12-27 20:47 2:fail 12-27 20:57 2:fail 12-28 04:52 3:fail 12-28 05:01 3:fail
  last wrong: earliest first:  (wanted TEST 26DEC PRJ x3b Permit granted < TEST 26DEC PRJ x3b Opening day)
- step 7: 12-27 19:24 2:fail 12-27 20:52 2:fail 12-27 21:02 2:fail 12-28 04:57 3:fail 12-28 05:05 3:fail
  last wrong: starts with Travis, today, On Track: {"Author":"Boon Hong Chai (Travis)","Date":"28/12/2026","Status":"On Track","Progress":"0","Description":"Summary How’s this project going? Activities Milestone (wanted true)
- step 11: 12-27 19:25 2:error 12-27 20:54 2:pass 12-27 21:04 2:pass 12-28 04:59 3:pass 12-28 05:07 3:pass
  last wrong: locator.click: Target page, context or browser has been closed Call log:   - waiting for locator('.recordHeader .icon-more_horiz:visible, .recordHeader .icon-moreop:visible').last()

## E2E-PRJ-10 Changes after the order is confirmed: credit, corrections, more work, a cancelled order
script `tests/project/E2E-PRJ-10.js`, 11 steps, 3 repeats
- step 1: 12-27 21:24 2:error 12-27 21:29 2:error 12-28 05:22 3:pass
  last wrong: No button "Credit Note" on this record. Buttons: 
- step 2: 12-27 21:25 2:error 12-27 21:29 2:error 12-28 05:23 3:pass
  last wrong: "Quantity" is not on this form now (hidden or on a closed tab)
- step 3: 12-27 21:25 2:error 12-27 21:30 2:error 12-28 05:24 3:pass
  last wrong: No button "Create Invoice" on this record. Buttons: 
- step 4: 12-27 21:25 2:error 12-27 21:30 2:error 12-28 05:25 3:pass
  last wrong: No button "Create Invoice" on this record. Buttons: 
- step 5: 12-27 21:25 2:error 12-27 21:30 2:error 12-28 05:26 3:pass
  last wrong: No button "Create Invoice" on this record. Buttons: 
- step 6: 12-27 21:25 2:blocked 12-27 21:30 2:blocked 12-28 05:27 3:pass
  last wrong: "d3" is missing: the step that makes it did not work
- step 7: 12-27 21:26 2:error 12-27 21:30 2:error 12-28 05:28 3:pass
  last wrong: The table "Order Lines" is not on this form now
- step 8: 12-27 21:26 2:error 12-27 21:31 2:error 12-28 05:29 3:pass
  last wrong: "Task" does not offer "undefined". It offers: No matching results Task
- step 9: 12-27 21:27 2:error 12-27 21:32 2:error 12-28 05:30 3:pass
  last wrong: locator.evaluate: Timeout 10000ms exceeded. Call log:   - waiting for locator('body').locator('[id$="-6ab0c740e43d174ab37535b0"].customFormItem').first()
- step 10: 12-27 21:28 2:error 12-27 21:33 2:error 12-28 05:32 3:pass
  last wrong: "Product" does not offer "TEST 26DEC PRJ x2b Consulting hour". It offers: No matching results New Variant
- step 11: 12-27 21:28 2:blocked 12-27 21:33 2:blocked 12-28 05:33 3:pass
  last wrong: "cancelled" is missing: the step that makes it did not work

## E2E-PRJ-11 Man-days and standard tasks: support sold in days, a site visit from a task template
script `tests/project/E2E-PRJ-11.js`, 8 steps, 3 repeats
- step 1: 12-27 21:37 2:error 12-27 21:42 2:error 12-28 05:35 3:pass
  last wrong: "Product" does not offer "TEST 26DEC PRJ x2b Consulting hour". It offers: No matching results New Variant
- step 2: 12-27 21:37 2:error 12-27 21:42 2:error 12-28 05:38 3:pass
  last wrong: "Project" does not offer "undefined". It offers: No matching results Project
- step 3: 12-27 21:37 2:blocked 12-27 21:42 2:blocked 12-28 05:38 3:pass
  last wrong: "check" is missing: the step that makes it did not work
- step 4: 12-27 21:37 2:blocked 12-27 21:42 2:blocked 12-28 05:39 3:pass
  last wrong: "made" is missing: the step that makes it did not work
- step 5: 12-27 21:37 2:blocked 12-27 21:42 2:blocked 12-28 05:40 3:pass
  last wrong: "o1" is missing: the step that makes it did not work
- step 6: 12-27 21:38 2:error 12-27 21:43 2:error 12-28 05:41 3:pass
  last wrong: "Project" does not offer "undefined". It offers: No matching results Project
- step 7: 12-27 21:39 2:error 12-27 21:44 2:error 12-28 05:42 3:pass
  last wrong: "Product" does not offer "TEST 26DEC PRJ x2b Site visit". It offers: No matching results New Variant
- step 8: 12-27 21:39 2:blocked 12-27 21:44 2:blocked 12-28 05:43 3:pass
  last wrong: "o2" is missing: the step that makes it did not work

## E2E-PRJ-15 What a project really earns: subcontractor, refund, own hours, invoice
script `tests/project/E2E-PRJ-15.js`, 9 steps, 3 repeats
- step 1: 12-27 22:14 2:error 12-27 22:15 2:error 12-28 06:10 3:pass
  last wrong: "Product" does not offer "TEST 26DEC PRJ x2b Consulting hour". It offers: No matching results New Variant
- step 2: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:11 3:pass
  last wrong: "p" is missing: the step that makes it did not work
- step 3: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:12 3:pass
  last wrong: "po" is missing: the step that makes it did not work
- step 4: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:13 3:pass
  last wrong: "bill" is missing: the step that makes it did not work
- step 5: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:15 3:pass
  last wrong: "p" is missing: the step that makes it did not work
- step 6: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:15 3:pass
  last wrong: "sk" is missing: the step that makes it did not work
- step 7: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:15 3:pass
  last wrong: "sk" is missing: the step that makes it did not work
- step 8: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:15 3:pass
  last wrong: "sk" is missing: the step that makes it did not work
- step 9: 12-27 22:14 2:blocked 12-27 22:15 2:blocked 12-28 06:16 3:pass
  last wrong: "sk" is missing: the step that makes it did not work

## E2E-PRJ-17 What is late and where does the work pile up
script `tests/project/E2E-PRJ-17.js`, 7 steps, 3 repeats
- step 2: 12-27 22:28 2:pass 12-28 06:28 3:fail 12-28 06:41 3:pass
  last wrong: bNew changed by: 4 (wanted 3)
- step 5: 12-27 22:35 2:pass 12-28 06:35 3:pass 12-28 06:48 3:fail
  last wrong: bNew changed by: -2 (wanted -1)
