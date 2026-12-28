# master: flows that are not steady yet


## E2E-MASTER-03 A new article from the product form to the first purchase, the first sale and a price change
script `tests/master/E2E-MASTER-03.js`, 14 steps, 4 repeats
- step 6: 12-27 17:16 2:error 12-27 17:27 2:pass 12-28 04:09 3:error 12-28 04:18 3:pass
  last wrong: "Product" does not offer "TEST 26DEC MASTER x3 glass jar". It offers: [7F3MBLYQ] TEST 26DEC MASTER x3 glass jar | TEST 26DEC MASTER x3 glass sheet
- step 7: 12-27 17:16 2:fail 12-27 17:28 2:pass 12-28 04:09 3:fail 12-28 04:19 3:pass
  last wrong: Products shows On Hand 20: TEST 26DEC MASTER x3 glass jar Internal Reference 7F3MBLYQ Sales Price RM 25.00 Unit Units On Hand 0.00 Forecasted 0.00 TEST 26DEC MASTER x3 glass sheet Interna (wanted true); Products shows Forecasted 20: TEST 26DEC MASTER x3 glass jar Internal Reference 7F3MBLYQ Sales Price RM 25.00 Unit Units On Hand 0.00 Forecasted 0.00 TEST 26DEC MASTER x3 glass sheet Interna (wanted true); List shows 
- step 8: 12-27 17:17 2:fail 12-27 17:28 2:pass 12-28 04:09 3:fail 12-28 04:19 3:pass
  last wrong: Product Type grey: {"shown":true,"required":true,"readonly":false,"text":"Goods Service Combo","error":""} (wanted true); Unit grey: {"shown":true,"required":true,"readonly":false,"text":"Units","error":""} (wanted true); Track Inventory grey: {"shown":true,"required":false,"readonly":false,"text":"","error":""} (wanted true)
- step 9: 12-27 17:18 2:fail 12-27 17:30 2:fail 12-28 04:11 3:fail 12-28 04:20 3:fail
  last wrong: country on the delivery address: false · no proof: nothing happened, or no answer came · Nothing to save: the edit bar is not open (wanted saved)
- step 10: 12-27 17:18 2:blocked 12-27 17:32 2:pass 12-28 04:11 3:blocked 12-28 04:22 3:pass
  last wrong: "so" is missing: the step that makes it did not work
- step 11: 12-27 17:18 2:blocked 12-27 17:32 2:pass 12-28 04:11 3:blocked 12-28 04:23 3:pass
  last wrong: "so" is missing: the step that makes it did not work
- step 12: 12-27 17:19 2:error 12-27 17:33 2:pass 12-28 04:12 3:error 12-28 04:23 3:pass
  last wrong: "Product" does not offer "TEST 26DEC MASTER x3 glass jar". It offers: [7F3MBLYQ] TEST 26DEC MASTER x3 glass jar | TEST 26DEC MASTER x3 glass sheet
- step 13: 12-27 17:20 2:fail 12-27 17:34 2:pass 12-28 04:13 3:fail 12-28 04:24 3:pass
  last wrong: Forecasted: 0.00 (wanted 15)

## E2E-MASTER-06 The range changes: a new size, a dropped size with stock, no more colours
script `tests/master/E2E-MASTER-06.js`, 10 steps, 3 repeats
- step 1: 12-27 18:03 2:error 12-27 18:05 2:pass 12-28 04:47 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetFilterRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 2: 12-27 18:03 2:error 12-27 18:06 2:pass 12-28 04:48 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetRowRelationRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 3: 12-27 18:03 2:error 12-27 18:08 2:pass 12-28 04:50 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetFilterRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 4: 12-27 18:03 2:error 12-27 18:09 2:pass 12-28 04:51 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetRowRelationRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 5: 12-27 18:03 2:error 12-27 18:10 2:pass 12-28 04:52 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetFilterRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 6: 12-27 18:03 2:error 12-27 18:11 2:pass 12-28 04:53 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetRowRelationRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 7: 12-27 18:03 2:error 12-27 18:13 2:pass 12-28 04:55 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetRowRelationRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 8: 12-27 18:03 2:error 12-27 18:15 2:pass 12-28 04:56 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetFilterRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 9: 12-27 18:04 2:error 12-27 18:16 2:pass 12-28 04:58 3:pass
  last wrong: No button "Archive" on this record. Buttons: 
- step 10: 12-27 18:04 2:error 12-27 18:18 2:pass 12-28 04:59 3:pass
  last wrong: Cannot read properties of undefined (reading 'id')

## E2E-MASTER-07 A product group carries the accounts and the cost method
script `tests/master/E2E-MASTER-07.js`, 9 steps, 7 repeats
- step 6: 12-27 19:24 2:fail 12-27 20:52 2:fail 12-27 21:02 2:pass 12-28 05:06 3:fail 12-28 05:14 3:fail
  last wrong: accounts of the lines: tea 520100, vase 520200, vase 520200 (wanted tea 520100, vase 520100, vase 520200)
- step 7: 12-27 19:24 2:fail 12-27 20:52 2:fail 12-27 21:02 2:pass 12-28 05:06 3:fail 12-28 05:15 3:fail
  last wrong: journal 220100/48/0 520100/0/28 520200/0/20: [["220100",48,0],["520100",0,8],["520200",0,40]] (wanted true)

## E2E-MASTER-08 Everything that is not plain goods: services, expenses, landed cost, gift set and a box made of other goods
script `tests/master/E2E-MASTER-08.js`, 7 steps, 4 repeats
- step 2: 12-27 21:07 2:error 12-27 21:15 2:pass 12-28 05:18 3:pass 12-28 05:26 3:pass
  last wrong: "Create Invoice" opened no window to fill in 15 s
- step 4: 12-27 21:08 2:error 12-27 21:18 2:pass 12-28 05:20 3:error 12-28 05:27 3:error
  last wrong: page.reload: Timeout 10000ms exceeded. Call log:   - waiting for navigation until "load"

## E2E-MASTER-09 The customer moves house, changes its numbers and its buyer changes employer
script `tests/master/E2E-MASTER-09.js`, 10 steps, 3 repeats
- step 1: 12-27 21:24 2:error 12-27 21:31 2:pass 12-28 05:30 3:pass
  last wrong: "Street" is not on this form now (hidden or on a closed tab)
- step 2: 12-27 21:25 2:fail 12-27 21:32 2:pass 12-28 05:31 3:pass
  last wrong: Street: 12 Jalan Ampang (wanted 8 Jalan Wong Ah Fook)
- step 8: 12-27 21:30 2:fail 12-27 21:35 2:pass 12-28 05:34 3:pass
  last wrong: Mei Ling is not offered: Select Contacts Name Address Type Email Phone Job Position Cancel Confirm (wanted true)
- step 10: 12-27 21:31 2:fail 12-27 21:37 2:pass 12-28 05:35 3:pass
  last wrong: now she is offered: Select Contacts Name Address Type Email Phone Job Position Cancel Confirm (wanted true)

## E2E-MASTER-10 One customer was entered three times: find the doubles and merge them
script `tests/master/E2E-MASTER-10.js`, 8 steps, 4 repeats
- step 1: 12-27 21:39 2:error 12-27 21:43 2:pass 12-28 05:36 3:pass 12-28 05:41 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetRowDetail     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 2: 12-27 21:41 2:error 12-27 21:45 2:pass 12-28 05:38 3:pass 12-28 05:43 3:pass
  last wrong: "Customer" does not offer "TEST 26DEC MASTER x2 Harmoni Retail". It offers: TEST 26DEC MASTER x2 Kedai Harmoni Sdn. Bhd. | TEST 26DEC MASTER x2 Kedai Harmoni Sdn. Bhd., Delivery | TEST 26DEC MASTER x2 Kedai Harmoni Sdn. Bhd., Invoice | TEST 26DEC MASTER x2 Ked
- step 3: 12-27 21:41 2:blocked 12-27 21:46 2:error 12-28 05:38 3:error 12-28 05:44 3:error
  last wrong: locator.hover: Timeout 10000ms exceeded. Call log:   - waiting for locator('.sheetViewTable .control-rowHead.row-id-5b3c435e-4aba-407d-80d0-6e282236a66b').first()
- step 4: 12-27 21:41 2:blocked 12-27 21:46 2:error 12-28 05:39 3:error 12-28 05:44 3:error
  last wrong: locator.hover: Timeout 10000ms exceeded. Call log:   - waiting for locator('.sheetViewTable .control-rowHead.row-id-b701edce-f60b-400d-ad19-3cddad2282b1').first()
- step 5: 12-27 21:41 2:blocked 12-27 21:47 2:error 12-28 05:39 3:error 12-28 05:45 3:error
  last wrong: locator.hover: Timeout 10000ms exceeded. Call log:   - waiting for locator('.sheetViewTable .control-rowHead.row-id-991b877a-db75-49aa-a855-87a6f94d0b1b').first()
- step 6: 12-27 21:41 2:blocked 12-27 21:48 2:error 12-28 05:40 3:error 12-28 05:45 3:error
  last wrong: locator.hover: Timeout 10000ms exceeded. Call log:   - waiting for locator('.sheetViewTable .control-rowHead.row-id-5b3c435e-4aba-407d-80d0-6e282236a66b').first()
- step 7: 12-27 21:41 2:blocked 12-27 21:48 2:fail 12-28 05:40 3:fail 12-28 05:46 3:fail
  last wrong: not offered as customer: ["TEST 26DEC MASTER x3b Harmoni Retail","TEST 26DEC MASTER x3b Harmoni Retail, TEST 26DEC MASTER x3b Farid","TEST 26DEC MASTER x3b Harmoni Trading"] (wanted true)
- step 8: 12-27 21:41 2:blocked 12-27 21:49 2:error 12-28 05:40 3:error 12-28 05:46 3:error
  last wrong: locator.hover: Timeout 10000ms exceeded. Call log:   - waiting for locator('.sheetViewTable .control-rowHead.row-id-5b3c435e-4aba-407d-80d0-6e282236a66b').first()

## E2E-MASTER-11 Everything about one customer on one page: activities, figures, statement
script `tests/master/E2E-MASTER-11.js`, 10 steps, 3 repeats
- step 6: 12-27 21:57 2:pass 12-28 05:55 3:fail 12-28 06:06 3:pass
  last wrong: Total Due: RM 100.00 (wanted /130\.00/); INV/2026/00335 | 70.00 (wanted 2 lines)

## E2E-MASTER-12 Taken out of use and brought back: products, a till product and a customer
script `tests/master/E2E-MASTER-12.js`, 9 steps, 4 repeats
- step 1: 12-27 22:03 2:fail 12-27 22:11 2:fail 12-28 06:10 3:fail 12-28 06:18 3:fail
  last wrong: message: part of a combo: 2026-12-28 06:17:54 | done | TEST 26DEC MASTER x3b glass jar | You cannot archive TEST 26DEC MASTER x3b glass jar: it is part of a combo, set as a special produ (wanted true)
- step 2: 12-27 22:07 2:fail 12-27 22:15 2:fail 12-28 06:14 3:fail 12-28 06:22 3:fail
  last wrong: Active: on (wanted the rule in the script); Active: on (wanted the rule in the script); product in view Archived: missing (wanted true); variant in view Archived: missing (wanted true); Orders: jar not offered: ["[Q75YPUDM] TEST 26DEC MASTER x3b glass jar","[Q75YPUDM] TEST 26DEC MASTER x3b glass jar large"] (wanted true); Purchase Orders: jar not offered: ["[Q75YPUDM] TEST 26DEC MASTER x3b glass jar","[Q75YPUDM] TEST
- step 3: 12-27 22:07 2:error 12-27 22:15 2:error 12-28 06:14 3:error 12-28 06:22 3:error
  last wrong: locator.waitFor: Timeout 4000ms exceeded. Call log:   - waiting for locator('body').locator('[id="formItem-6aa8ea0c4a22ad87b728cf0b-6aa8ea161204328eb1af1018"]').first().locator('.customFormItemControl').first().locator('input').first() to be visible

## E2E-MASTER-14 A salesperson's day on the Operation Deck: CRM, Sales, Contacts, Point of Sale
script `tests/master/E2E-MASTER-14.js`, 9 steps, 4 repeats
- step 1: 12-27 22:28 2:fail 12-27 22:39 2:fail 12-28 06:34 3:fail 12-28 06:43 3:fail
  last wrong: tiles on the view All: 0 (wanted 16)
- step 8: 12-27 22:34 2:pass 12-27 22:45 2:pass 12-28 06:40 3:error 12-28 06:48 3:error
  last wrong: locator.waitFor: Timeout 20000ms exceeded. Call log:   - waiting for locator('input[placeholder^="Search"]:visible').first() to be visible
- step 9: 12-27 22:35 2:fail 12-27 22:46 2:fail 12-28 06:40 3:fail 12-28 06:49 3:fail
  last wrong: TEST 26DEC MASTER x2b till: TE (wanted true)

## E2E-MASTER-15 The goods side on the Operation Deck: request, receipt, production, repair, maintenance, vehicles
script `tests/master/E2E-MASTER-15.js`, 9 steps, 4 repeats
- step 4: 12-27 22:51 2:pass 12-27 23:06 2:fail 12-28 06:53 3:pass 12-28 07:08 3:fail
  last wrong: On Hand on the page: 20.00 (wanted 10); On Hand: 20.00 (wanted 10)
- step 6: 12-27 22:55 2:fail 12-27 23:10 2:fail 12-28 06:57 3:fail 12-28 07:12 3:fail
  last wrong: status on the page, without a reload: New (wanted Cancelled)

## E2E-MASTER-17 The company, the page Settings, the menu and the shared lists
script `tests/master/E2E-MASTER-17.js`, 10 steps, 4 repeats
- step 3: 12-27 23:41 2:fail 12-28 00:12 2:fail 12-28 07:41 3:fail 12-28 08:14 3:fail
  last wrong: each opens a list without error: Analytic Accounts -> Analytic Accounts (wanted true)
