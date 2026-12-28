# mrp: flows that are not steady yet


## E2E-MRP-01 Set up the workshop and the recipe of a dining table
script `tests/mrp/E2E-MRP-01.js`, 11 steps, 4 repeats
- step 4: 12-27 15:49 2:fail 12-27 16:00 2:fail 12-28 03:32 3:fail 12-28 03:42 3:fail
  last wrong: egory: TEST 26DEC MRP x3b Workshop; Track Inventory: on; Purchase: on; Variants: TEST 26DEC MRP x3b Table Leg | 8.00; Cost: 8.00; Unit: Units; Category: TEST 26DEC MRP x3b Workshop; Track Inventory: on; Purchase: on; Variants: TEST 26DEC MR

## E2E-MRP-03 An order finished in two goes, the rest cancelled
script `tests/mrp/E2E-MRP-03.js`, 9 steps, 3 repeats
- step 8: 12-27 16:33 2:pass 12-28 04:18 3:fail 12-28 04:30 3:pass
  last wrong: State: Confirmed (wanted Done); Quantity Producing:  (wanted 3)
- step 9: 12-27 16:33 2:pass 12-28 04:19 3:fail 12-28 04:30 3:pass
  last wrong: On Hand since step 1: table: 7 (wanted 10); On Hand since step 1: offcut: 7 (wanted 10); On Hand since step 1: top: 6 (wanted 3); On Hand since step 1: leg: 24 (wanted 12); On Hand since step 1: screw: 96 (wanted 48); On Hand since step 1: varnish: 1.5 (wanted 0.75); Reserved since step 1: top: 3 (wanted 0); Reserved since step 1: leg: 12 (wanted 0); Reserved since step 1: screw: 48 (wanted 0); Reserved since step 1:

## E2E-MRP-06 The customer changes and cancels an order that is already in production
script `tests/mrp/E2E-MRP-06.js`, 7 steps, 3 repeats
- step 1: 12-27 16:59 2:pass 12-28 04:57 3:pass 12-28 05:08 3:fail
  last wrong: Made For:  (wanted WH/MO/00497)
- step 2: 12-27 17:02 2:pass 12-28 05:00 3:fail 12-28 05:10 3:pass
  last wrong: drawers on order for five cabinets: 4 (wanted 10)
- step 5: 12-27 17:04 2:pass 12-28 05:02 3:pass 12-28 05:12 3:fail
  last wrong: the message: 2026-12-28 05:11:04 | done | TEST 26DEC MRP x3 Cabinet | S01778: only 4 Units of TEST 26DEC MRP x3 Cabinet are needed now, not 5. They were ordered for it with  (wanted /\b4(\.0+)? Units of .* are no longer needed, the delivery was cancelled/)

## E2E-MRP-11 Other parts, a spoiled part and more pieces than planned
script `tests/mrp/E2E-MRP-11.js`, 11 steps, 9 repeats
- step 1: 12-27 18:16 2:pass 12-27 19:17 2:error 12-27 19:31 2:error 12-27 20:44 2:error 12-27 21:00 2:error 12-28 01:01 2:error 12-28 01:25 2:pass 12-28 06:15 3:pass 12-28 06:33 3:error
  last wrong: page.goto: net::ERR_ABORTED at https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9 Call log:   - navigating to "https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9", waiting until "domcontentloaded"
- step 2: 12-27 18:18 2:pass 12-27 19:19 2:pass 12-27 19:33 2:pass 12-27 20:46 2:pass 12-27 21:05 2:fail 12-28 01:07 2:fail 12-28 01:29 2:fail 12-28 06:17 3:pass 12-28 06:35 3:pass
  last wrong: the components transfer holds 3, 12, 48, 750, 12: x2b Table Leg/12/12/Ready, x2b Table Top/3/3/Ready, x2b Screw/48/48/Ready, x2b Varnish/750/750/Ready, x2b Felt Pad/12/0/Waiting (wanted true)
- step 3: 12-27 18:19 2:pass 12-27 19:20 2:pass 12-27 19:34 2:pass 12-27 20:47 2:pass 12-27 21:08 2:fail 12-28 01:09 2:fail 12-28 01:31 2:fail 12-28 06:18 3:pass 12-28 06:37 3:fail
  last wrong: the components transfer holds 3, 13, 48, 750, 12: x3b Table Top/3/3/Waiting, x3b Screw/48/0/Waiting, x3b Table Leg/13/13/Waiting, x3b Varnish/750/750/Waiting, x3b Felt Pad/12/12/Waiting (wanted true)
- step 4: 12-27 18:20 2:pass 12-27 19:21 2:pass 12-27 19:35 2:pass 12-27 20:48 2:pass 12-27 21:11 2:fail 12-28 01:11 2:fail 12-28 01:34 2:fail 12-28 06:18 3:pass 12-28 06:39 3:fail
  last wrong: free again: varnish: 0 (wanted 0.75)
- step 5: 12-27 19:22 2:pass 12-27 19:35 2:pass 12-27 20:49 2:pass 12-27 21:13 2:fail 12-28 01:12 2:error 12-28 01:36 2:fail 12-28 06:19 3:pass 12-28 06:40 3:pass
  last wrong: the components transfer holds 3, 13, 48, 12: x2b Table Leg/13/13/Ready, x2b Table Top/3/2/Partially Available, x2b Screw/48/48/Ready, x2b Felt Pad/12/0/Waiting (wanted true); MO Readiness: Waiting (wanted Ready)
- step 7: 12-27 19:24 2:pass 12-27 20:52 2:pass 12-27 21:21 2:fail 12-28 01:18 2:fail 12-28 01:42 2:fail 12-28 06:22 3:pass 12-28 06:43 3:pass
  last wrong: State: Confirmed (wanted Done); Quantity Producing:  (wanted 3); On Hand: top: 0 (wanted -3); On Hand: leg: 0 (wanted -13); On Hand: screw: 0 (wanted -48); On Hand: pad: 0 (wanted -12); On Hand: table: 0 (wanted 3); On Hand: offcut: 0 (wanted 2); On Hand: chips: 0 (wanted 1)
- step 8: 12-27 19:25 2:pass 12-27 20:53 2:pass 12-27 21:26 2:fail 12-28 01:23 2:fail 12-28 01:47 2:fail 12-28 06:23 3:pass 12-28 06:44 3:pass
  last wrong: Real Cost of Components: 0.00 (wanted 264.8); Real Cost of Operations: 0.00 (wanted 190); Real Extra Cost: 0.00 (wanted 9); Real Cost: 0.00 (wanted 463.8); Real Cost of Components: RM 0.00 (wanted 264.8); Real Cost of Operations: RM 0.00 (wanted 190); Real Extra Cost: RM 0.00 (wanted 9); Real Cost: RM 0.00 (wanted 463.8); TEST 26DEC MRP x2b Assemble the table | Waiting Another Operation | | 0.00 (wanted [{"Work Order
- step 9: 12-27 20:59 2:fail 12-28 06:25 3:pass 12-28 06:46 3:pass
  last wrong: State: Confirmed (wanted Done); On Hand: top: 0 (wanted -4); On Hand: leg: 0 (wanted -16); On Hand: screw: 0 (wanted -64); On Hand: varnish: 0 (wanted -1); On Hand: table: 0 (wanted 4); On Hand: offcut: 0 (wanted 4)
- step 10: 12-28 06:31 3:fail 12-28 06:55 3:fail
  last wrong: the components transfer holds 5, 20, 80, 1250: x3b Table Leg/20/7/Partially Available, x3b Table Top/5/1/Partially Available, x3b Screw/80/36/Partially Available, x3b Varnish/1250/1250/Ready (wanted true)

## E2E-MRP-15 Finished tables are taken apart again
script `tests/mrp/E2E-MRP-15.js`, 8 steps, 4 repeats
- step 1: 12-27 22:55 2:fail 12-27 23:09 2:fail 12-28 08:08 3:fail 12-28 08:22 3:fail
  last wrong: State: Confirmed (wanted Done); produced: table: 0 (wanted 4); produced: offcut: 0 (wanted 4); Real Cost of Components: 0.00 (wanted 354.4)
- step 2: 12-27 22:56 2:error 12-27 23:10 2:error 12-28 08:09 3:error 12-28 08:22 3:error
  last wrong: "Manufacturing Order" does not offer "WH/MO/00539". It offers: No matching results Manufacturing Order
- step 3: 12-27 22:56 2:error 12-27 23:10 2:error 12-28 08:10 3:error 12-28 08:23 3:error
  last wrong: "Manufacturing Order" does not offer "WH/MO/00539". It offers: No matching results Manufacturing Order
- step 4: 12-27 22:56 2:blocked 12-27 23:10 2:blocked 12-28 08:10 3:blocked 12-28 08:23 3:blocked
  last wrong: "ct" is missing: the step that makes it did not work
- step 5: 12-27 22:57 2:fail 12-27 23:11 2:fail 12-28 08:10 3:fail 12-28 08:24 3:fail
  last wrong: one unbuild order is listed with reference, quantity 1, Units, Done: [] (wanted true)
- step 8: 12-27 23:01 2:blocked 12-27 23:15 2:blocked 12-28 08:14 3:blocked 12-28 08:27 3:blocked
  last wrong: "ub" is missing: the step that makes it did not work

## E2E-MRP-16 Orders are cancelled at every stage, and one is made again
script `tests/mrp/E2E-MRP-16.js`, 9 steps, 4 repeats
- step 1: 12-27 23:17 2:pass 12-27 23:40 2:error 12-28 08:27 3:error 12-28 08:51 3:error
  last wrong: page.goto: net::ERR_ABORTED at https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9 Call log:   - navigating to "https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9", waiting until "domcontentloaded"
- step 2: 12-27 23:18 2:pass 12-27 23:41 2:pass 12-28 08:29 3:pass 12-28 08:56 3:error
  last wrong: not finished after 300 s
- step 3: 12-27 23:23 2:fail 12-27 23:46 2:fail 12-28 08:34 3:fail
  last wrong: reserved by order L, free: top: undefined (wanted -3); reserved by order L, free: leg: undefined (wanted -12); reserved by order L, free: screw: undefined (wanted -48); reserved by order L, free: varnish: undefined (wanted -0.75); reserved by order L, free: pad: undefined (wanted -12)
- step 4: 12-27 23:28 2:fail 12-27 23:51 2:fail 12-28 08:38 3:fail
  last wrong: free again, free: top: undefined (wanted 0); free again, free: leg: undefined (wanted 0); free again, free: screw: undefined (wanted 
- step 5: 12-27 23:33 2:fail 12-27 23:56 2:fail 12-28 08:44 3:fail
  last wrong: free again, free: top: undefined (wanted 0); free again, free: leg: undefined (wanted 0); free again, free: screw: undefined (wanted 0); free again, free: varnish: undefined (wanted 0); free again, free: pad: undefined (wanted 0)
- step 8: 12-27 23:39 2:fail 12-28 00:02 2:fail 12-28 08:49 3:fail
  last wrong: State: Confirmed (wanted Done); made, on: table: 0 (wanted 3); made, on: offcut: 0 (wanted 3); made, on: top: 0 (wanted -3); made, on: leg: 0 (wanted -12); made, on: screw: 0 (wanted -48); made, on: varnish: 0 (wanted -0.75); made, on: pad: 0 (wanted -12)

## E2E-MRP-18 How well does the press run? Capacity, speed, learning and OEE
script `tests/mrp/E2E-MRP-18.js`, 9 steps, 3 repeats
- step 1: 12-28 00:18 2:pass 12-28 09:12 3:fail 12-28 09:18 3:error
  last wrong: not finished after 300 s

## E2E-MRP-19 Quote a desk: what will it cost and what is missing?
script `tests/mrp/E2E-MRP-19.js`, 7 steps, 3 repeats
- step 2: 12-28 00:37 2:pass 12-28 09:21 3:pass 12-28 09:35 3:fail
  last wrong: Cost by the Bill:  (wanted 149)
- step 7: 12-28 00:41 2:pass 12-28 09:30 3:fail
  last wrong: Status: Waiting (wanted /Ready|Done/); Status: Ready (wanted Done); tops On Hand: 0 (wanted 10); tops Free to Use: 0 (wanted 10); tops not missing: 10 missing (wanted true); tubes On Hand: 0 (wanted 20); tubes Free to Use: 0 (wanted 20); tubes missing: 40 missing (wanted /20.*(missing|Not Available)|(missing|Not Available).*20/i)

## E2E-MRP-20 The month on the Production Dashboard
script `tests/mrp/E2E-MRP-20.js`, 6 steps, 3 repeats
- step 1: 12-28 00:42 2:pass 12-28 09:37 3:fail 12-28 09:57 3:fail
  last wrong: Produced Panel: 4 (wanted 6); Sheets used: 4 (wanted 6); Sheet cost: 28 (wanted 42); Orders for Panel: 1 (wanted 3); Power cut times: undefined (wanted 1); Power cut minutes = its line in Work Center Time: undefined and 0 (wanted true)
- step 2: 12-28 00:43 2:pass 12-28 09:40 3:fail 12-28 09:59 3:fail
  last wrong: Expected Duration: 130.00 (wanted 70)
- step 3: 12-28 00:46 2:pass 12-28 09:53 3:fail
  last wrong: Real Duration: 130.00 (wanted 70)
- step 4: 12-28 00:47 2:pass 12-28 09:54 3:error
  last wrong: Orders by product, Panel +1: 1, wanted 1
- step 5: 12-28 00:48 2:pass 12-28 09:55 3:blocked
  last wrong: "f4" is missing: the step that makes it did not work
- step 6: 12-28 00:49 2:pass 12-28 09:56 3:fail
  last wrong: rows: 1 (wanted 4); quantities: 4 (wanted 1,2,3,4)
