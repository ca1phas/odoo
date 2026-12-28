# sales: flows that are not steady yet


## E2E-SALES-05 Price lists: dealer, quantity, dated and cost prices
script `tests/sales/E2E-SALES-05.js`, 11 steps, 3 repeats
- step 10: 12-26 17:49 2:error 12-26 18:02 2:error 12-28 00:07 3:pass
  last wrong: "Other Pricelist" does not offer "TEST 26DEC SALES x2b Loop A". It offers: No matching results New Pricelist

## E2E-SALES-07 Quotation template with headings, hidden prices and optional extras
script `tests/sales/E2E-SALES-07.js`, 12 steps, 5 repeats
- step 3: 12-27 12:04 2:pass 12-27 12:23 2:pass 12-27 17:57 2.3:error 12-27 18:00 2.3:pass 12-28 00:23 3:pass
  last wrong: page.goto: net::ERR_ABORTED at https://www.nocoly.com/worksheet/6ab09897e43d174ab3752d7b/view/6ab09897e43d174ab3752d7f Call log:   - navigating to "https://www.nocoly.com/worksheet/6ab09897e43d174ab3752d7b/view/6ab09897e43d174ab3752d7f", waiting until "domcont
- step 4: 12-27 12:04 2:pass 12-27 12:23 2:pass 12-27 17:57 2.3:blocked 12-27 18:01 2.3:pass 12-28 00:23 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 5: 12-27 12:05 2:pass 12-27 12:23 2:pass 12-27 17:57 2.3:blocked 12-27 18:01 2.3:pass 12-28 00:23 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 6: 12-27 12:06 2:pass 12-27 12:25 2:pass 12-27 17:57 2.3:blocked 12-27 18:02 2.3:pass 12-28 00:25 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 7: 12-27 12:08 2:pass 12-27 12:26 2:pass 12-27 17:57 2.3:blocked 12-27 18:04 2.3:pass 12-28 00:26 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 8: 12-27 12:11 2:pass 12-27 12:29 2:pass 12-27 17:57 2.3:error 12-27 18:06 2.3:pass 12-28 00:28 3:pass
  last wrong: page.evaluate: Target crashed 
- step 9: 12-27 12:12 2:pass 12-27 12:30 2:pass 12-27 17:57 2.3:blocked 12-27 18:08 2.3:pass 12-28 00:30 3:pass
  last wrong: "order" is missing: the step that makes it did not work
- step 10: 12-27 12:15 2:pass 12-27 12:32 2:pass 12-27 17:57 2.3:error 12-27 18:10 2.3:pass 12-28 00:32 3:pass
  last wrong: page.goto: Page crashed Call log:   - navigating to "https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6ab09897e43d174ab3752d7b/6ab0e816e43d174ab3753a42/row/d5c1ab3b-4d80-483c-91c5-7d3dc575c369", waiting until "domcontentloaded"
- step 11: 12-27 12:18 2:pass 12-27 12:34 2:pass 12-27 17:57 2.3:error 12-27 18:12 2.3:pass 12-28 00:34 3:pass
  last wrong: page.goto: Page crashed Call log:   - navigating to "https://www.nocoly.com/worksheet/6ab09897e43d174ab3752d7b/view/6ab09897e43d174ab3752d7f", waiting until "domcontentloaded"
- step 12: 12-27 12:19 2:fail 12-27 12:35 2:error 12-27 17:57 2.3:blocked 12-27 18:13 2.3:pass 12-28 00:35 3:pass
  last wrong: "order" is missing: the step that makes it did not work

## E2E-SALES-08 Products with variants, and a set sold at one price
script `tests/sales/E2E-SALES-08.js`, 10 steps, 4 repeats
- step 8: 12-27 12:57 2:fail 12-27 13:20 2:fail 12-28 00:53 3:fail 12-28 01:14 3:fail
  last wrong: to deliver: x3 oak desk 2 / x3b lamp (Brass) 2 (wanted /^oak desk 2 \/ .*lamp \(Brass\) 2$/)

## E2E-SALES-09 Delivery methods: what each costs and for whom it is refused
script `tests/sales/E2E-SALES-09.js`, 8 steps, 3 repeats
- step 8: 12-27 13:39 2:pass 12-28 01:31 3:error 12-28 01:45 3:pass
  last wrong: page.reload: Timeout 10000ms exceeded. Call log:   - waiting for navigation until "load"

## E2E-SALES-10 An order with a delivery charge: free, changed, taken off
script `tests/sales/E2E-SALES-10.js`, 10 steps, 3 repeats
- step 1: 12-27 13:44 2:pass 12-27 13:53 2:fail 12-28 01:47 3:pass
  last wrong: store: false · no proof: nothing happened, or no answer came · Nothing to save: the edit bar is not open (wanted saved)
- step 5: 12-27 13:52 2:fail 12-27 14:01 2:fail 12-28 01:52 3:pass
  last wrong: Status: Ready (wanted Done)

## E2E-SALES-11 The customer changes a confirmed order
script `tests/sales/E2E-SALES-11.js`, 11 steps, 3 repeats
- step 6: 12-27 14:19 2:error 12-27 14:33 2:pass 12-28 02:08 3:pass
  last wrong: No button "Create Backorder" on this record. Buttons: Check Availability, Validate, Sign, Print Labels, Add a Product, Put In Pack, Split, Add to Batch, Moves, Unreserve, Scrap, Cancel Transfer
- step 7: 12-27 14:19 2:fail 12-27 14:34 2:pass 12-28 02:09 3:pass
  last wrong: message in the line window:  (wanted /cannot be decreased below the amount already delivered/i); the save is refused: [] (wanted true); lines unchanged: chair 0, desk 1 (wanted chair 0, desk 3)
- step 8: 12-27 14:19 2:blocked 12-27 14:35 2:pass 12-28 02:09 3:pass
  last wrong: "del2" is missing: the step that makes it did not work
- step 10: 12-27 14:22 2:fail 12-27 14:36 2:pass 12-28 02:10 3:pass
  last wrong: Untaxed Amount: 500.00 (wanted 1500); Tax: 50.00 (wanted 150); Total: 550.00 (wanted 1650)
- step 11: 12-27 14:26 2:fail 12-27 14:37 2:pass 12-28 02:11 3:pass
  last wrong: Operations: no lines (wanted [{"Product":"TEST 26DEC SALES x2 oak desk","Demand":3},{"Product":"TEST 26DEC SALES x2 office chair","Demand":1}]); Untaxed Amount: 2000.00 (wanted 1000); Tax: 200.00 (wanted 100); Total: 2200.00 (wanted 1100)

## E2E-SALES-12 The customer cancels: before, during and after delivery, and with a deposit paid
script `tests/sales/E2E-SALES-12.js`, 10 steps, 4 repeats
- step 6: 12-27 14:47 2:pass 12-27 15:06 2:fail 12-27 17:44 2.3:pass 12-28 02:20 3:pass
  last wrong: Pay: false · Payment Amount: Please fill in Payment Amount · Please fill in the record correctly (wanted saved); Payment Status: Not Paid (wanted Paid); Amount Due: 165.00 (wanted 0); Payment Status: Not Paid (wanted Paid)
- step 7: 12-27 14:47 2:pass 12-27 15:07 2:error 12-27 17:45 2.3:pass 12-28 02:21 3:pass
  last wrong: No button "Pay" on this record. Buttons: Send, Send To MyInvois, Debit Note, Schedule Activity, Launch Plan, Reset to Draft
- step 9: 12-27 14:53 2:fail 12-27 15:12 2:fail 12-27 17:49 2.3:pass 12-28 02:25 3:pass
  last wrong: Sold of the desk 2 higher: 27 (wanted 28)
