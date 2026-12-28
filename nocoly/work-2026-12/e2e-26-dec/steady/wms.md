# wms: flows that are not steady yet


## E2E-WMS-01 Open two warehouses with their shelves
script `tests/wms/E2E-WMS-01.js`, 10 steps, **never repeated by machine**

## E2E-WMS-03 Deliver to customers when the stock does not suffice for all
script `tests/wms/E2E-WMS-03.js`, 14 steps, 2 repeats
- step 9: 12-27 14:25 2:skip 12-28 05:26 3:pass
  last wrong: the window Sign opens and takes the drawing, but this test browser cannot store it: the file store answers 400 token parse error


## E2E-WMS-09 Move goods between shelves, refill the shelf, supply the branch
script `tests/wms/E2E-WMS-09.js`, 13 steps, 4 repeats
- step 3: 12-27 16:07 2:fail 12-27 16:27 2:fail 12-28 07:00 3:fail 12-28 07:28 3:fail
  last wrong: lines from Shelf B to Bin 1: 30 Done x3b tidy up (wanted 30 Done tidy up)
- step 11: 12-27 16:17 2:pass 12-27 16:38 2:pass 12-28 07:13 3:fail 12-28 07:41 3:fail
  last wrong: TEST 26DEC WMS x3b block | 18.0000 (wanted 1 lines); open receipts from the road: 18, 12 (wanted 18); Forecast: 75.000000 (wanted 63); To Order: 0.000000 (wanted 12)
- step 12: 12-27 16:19 2:pass 12-27 16:40 2:pass 12-28 07:22 3:fail 12-28 07:44 3:pass
  last wrong: TEST 26DEC WMS x3 block | 17.0000 (wanted 1 lines); x3 block at CRQ/Stock [on hand, reserved]: 68, 0 (wanted 62, 0); x3 block at Inter-warehouse transit [on hand, reserved]: -5, - (wanted 1, -); on the road in Physical Inventory: -5 (wanted 1); On Hand: 105.00 (wanted 99)

## E2E-WMS-10 Received goods find their shelf by themselves
script `tests/wms/E2E-WMS-10.js`, 15 steps, 4 repeats
- step 1: 12-27 16:45 2:fail 12-27 17:17 2:fail 12-28 07:49 3:fail 12-28 08:25 3:fail
  last wrong: capacity of the dowel: false · Product: Choose either a Product or a Package Type, not both. · Package Type: Choose either a Product or a Package Type, not both. · Choose either a Pro (wanted saved)
- step 2: 12-27 16:46 2:fail 12-27 17:18 2:fail 12-28 07:51 3:fail 12-28 08:26 3:fail
  last wrong: a package type is there: false (wanted true); a second line of the dowel: NO PROOF of a refusal: Submitted successfully · Operation completed · Add a Capacity Restored to the last interrupted content Clear Confirm Storage Category TES (wanted refused /already has a capacity|Duplicate/i)
- step 3: 12-27 16:47 2:pass 12-27 17:19 2:pass 12-28 07:53 3:fail 12-28 08:29 3:fail
  last wrong: capacity of the crate: false · Product: Choose either a Product or a Package Type, not both. · Package Type: Choose either a Product or a Package Type, not both. · Choose either a Pro (wanted saved); Storage Category Capacity: no lines (wanted [{"Storage Category":"TEST 26DEC WMS x3b Small parts","Quantity":2}]); Capacity Lines: TEST 26DEC WMS x3b dowel | 10.0000 | (wanted [{"Product":"TEST 26DEC WMS x3b dowel","Quan
- step 5: 12-27 16:50 2:pass 12-27 17:22 2:pass 12-28 07:56 3:pass 12-28 08:35 3:fail
  last wrong: To of x3b dowel: [["XVQ/Stock",24]] (wanted [["XVQ/Stock/TEST 26DEC WMS x3b Row/TEST 26DEC WMS x3b R1",24]]); x3b dowel at XVQ/Stock/TEST 26DEC WMS x3b Row/TEST 26DEC WMS x3b R1: 0 (wanted 24)
- step 6: 12-27 16:51 2:pass 12-27 17:24 2:pass 12-28 07:58 3:pass 12-28 08:40 3:fail
  last wrong: To of x3b dowel: [["XVQ/Stock",12]] (wanted [["XVQ/Stock/TEST 26DEC WMS x3b Row/TEST 26DEC WMS x3b R2",12]]); x3b dowel at XVQ/Stock/TEST 26DEC WMS x3b Row/TEST 26DEC WMS x3b R1: 0 (wanted 24)

## E2E-WMS-11 Pack goods in boxes, ship them, move and unpack them
script `tests/wms/E2E-WMS-11.js`, 15 steps, 9 repeats
- step 1: 12-27 17:53 2:pass 12-27 19:17 2:error 12-27 19:31 2:error 12-27 20:44 2:error 12-27 20:57 2:pass 12-28 04:31 2:pass 12-28 04:53 2:pass 12-28 08:44 3:pass 12-28 09:05 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetFilterRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 2: 12-27 17:55 2:pass 12-27 19:18 2:error 12-27 19:32 2:error 12-27 20:45 2:error 12-27 20:59 2:pass 12-28 04:32 2:pass 12-28 04:55 2:pass 12-28 08:45 3:pass 12-28 09:07 3:pass
  last wrong: "Product" does not offer "TEST 26DEC WMS x2d mug". It offers: No matching results New Variant
- step 3: 12-27 17:57 2:pass 12-27 19:18 2:blocked 12-27 19:32 2:blocked 12-27 20:45 2:blocked 12-27 21:01 2:pass 12-28 04:34 2:pass 12-28 04:56 2:pass 12-28 08:46 3:pass 12-28 09:12 3:fail
  last wrong: Status: Ready (wanted Done)
- step 4: 12-27 18:00 2:pass 12-27 19:19 2:error 12-27 19:33 2:error 12-27 20:46 2:error 12-27 21:04 2:pass 12-28 04:36 2:pass 12-28 04:58 2:pass 12-28 08:48 3:pass 12-28 09:20 3:fail
  last wrong: Status: Waiting (wanted /Ready|Done/); package of the mugs after the second press: MBC0000001 (wanted PACK/00248); two boxes with the code and a number: PACK/00248, (wanted true); Package Type: undefined (wanted TEST 26DEC WMS x3b Box)
- step 5: 12-27 18:01 2:pass 12-27 19:19 2:blocked 12-27 19:33 2:blocked 12-27 20:46 2:blocked 12-27 21:06 2:pass 12-28 04:37 2:pass 12-28 04:59 2:pass 12-28 08:50 3:pass
  last wrong: "Q" is missing: the step that makes it did not work
- step 6: 12-27 18:03 2:pass 12-27 19:20 2:error 12-27 19:33 2:error 12-27 20:47 2:error 12-27 21:09 2:pass 12-28 04:39 2:pass 12-28 05:01 2:pass 12-28 08:52 3:pass
  last wrong: "Package Types" does not offer "TEST 26DEC WMS x2d Box". It offers: No matching results
- step 7: 12-27 18:06 2:pass 12-27 19:20 2:error 12-27 19:34 2:error 12-27 20:47 2:error 12-27 21:11 2:error 12-28 04:41 2:pass 12-28 05:03 2:pass 12-28 08:53 3:pass
  last wrong: locator.click: Timeout 10000ms exceeded. Call log:   - waiting for locator('body').locator('[id$="-6b2a9610bb0a1fd6d9c222a2"].customFormItem').first().locator('.hap-select').first()
- step 8: 12-27 18:08 2:pass 12-27 19:20 2:blocked 12-27 19:34 2:blocked 12-27 20:47 2:blocked 12-27 21:19 2:fail 12-28 04:49 2:fail 12-28 05:11 2:fail 12-28 09:01 3:fail
  last wrong: Quantity in Package: 12.000000 (wanted 27); GRJ0000003 holds: [["x3 saucer",12]] (wanted [["x3 mug",15],["x3 saucer",12]]); GRJ0000003 holds: [["x3 saucer",12]] (wanted [["x3 mug",10],["x3 saucer",12]])
- step 9: 12-27 18:09 2:pass 12-27 19:20 2:blocked 12-27 19:34 2:blocked 12-27 20:47 2:blocked
  last wrong: "b1" is missing: the step that makes it did not work
- step 10: 12-27 18:09 2:pass 12-27 19:20 2:blocked 12-27 19:34 2:blocked 12-27 20:47 2:blocked
  last wrong: "b1" is missing: the step that makes it did not work
- step 11: 12-27 18:10 2:pass 12-27 19:20 2:blocked 12-27 19:34 2:blocked 12-27 20:47 2:blocked
  last wrong: "b1" is missing: the step that makes it did not work
- step 12: 12-27 18:13 2:pass 12-27 19:21 2:error 12-27 19:35 2:error 12-27 20:48 2:error
  last wrong: "Package Types" does not offer "TEST 26DEC WMS x2d Pallet box". It offers: No matching results
- step 13: 12-27 18:20 2:pass 12-27 19:22 2:error 12-27 20:50 2:error
  last wrong: "Operation Type" does not offer "TEST 26DEC WMS x2d Boxed receipts". It offers: No matching results New Operation Type
- step 14: 12-27 18:20 2:pass 12-27 19:23 2:error 12-27 20:51 2:error
  last wrong: locator.evaluate: Timeout 10000ms exceeded. Call log:   - waiting for locator('body').locator('[id$="-6acd955091143e1169ede1fb"].customFormItem').first().locator('img').first()
- step 15: 12-27 20:53 2:blocked
  last wrong: putB: rule in Archived: 0 (wanted 1); putP: rule in Archived: 0 (wanted 1)

## E2E-WMS-12 Lots with expiry dates, from the vendor to a recall
script `tests/wms/E2E-WMS-12.js`, 14 steps, 4 repeats
- step 1: 12-27 21:23 2:pass 12-28 09:24 3:pass 12-28 09:40 3:fail 12-28 09:50 3:pass
  last wrong: Status: Waiting (wanted Ready)
- step 2: 12-27 21:25 2:pass 12-28 09:28 3:fail 12-28 09:47 3:fail 12-28 09:51 3:pass
  last wrong: On Hand: 0.00 (wanted 20); On Hand: 0.00 (wanted 20); On Hand: 0.00 (wanted 20)
- step 9: 12-27 21:40 2:pass 12-28 10:04 3:fail
  last wrong: stock of glue by lot [on hand, reserved, free]: [["L-1 @ XVQ/Stock",[12,0,12]],["L-101 @ XVQ/Stock",[10,0,10]],["L-102 @ XVQ/Stock",[10,0,10]],["L-103 @ XVQ/Stock",[5,0,5]],["L-A @ XVQ/Stock",[6,0,0]],["L-B @ (wanted [["L-1 @ XVQ/Stock",[12,0,12]],["L-101 @ XVQ/Stock",[10,0,10]],["L-102 @ XVQ/Stock",[10,0,10]],["L-103 @ XVQ/Stock",[5,0)

## E2E-WMS-13 Machines with serial numbers
script `tests/wms/E2E-WMS-13.js`, 8 steps, 3 repeats
- step 7: 12-27 22:08 2:fail 12-27 22:30 2:fail 12-28 01:00 2.7:pass
  last wrong: reserved of drill in all: 2 (wanted 1); one of the numbers that came and are still here: S-0004, S-0001 (wanted true); On Hand: 1.00 (wanted 2); On Hand: 1.00 (wanted 2); Total Value: 100.00 (wanted 200)

## E2E-WMS-14 Broken goods are scrapped
script `tests/wms/E2E-WMS-14.js`, 9 steps, 2 repeats
- step 1: 12-27 22:33 2:fail 12-27 22:51 2:fail
  last wrong: Destination Location: Inventory adjustment (wanted /Scrap/)

## E2E-WMS-17 Bought or shipped for one order only
script `tests/wms/E2E-WMS-17.js`, 11 steps, 1 repeats
- step 8: 12-28 00:19 2:fail
  last wrong: or a bill of materials: TEST 26DEC WMS x2 rare part is replenished on order, but 3 Units could not be ordered: it has no vendor price. Add one under the Vendors of the product. The del (wanted /bill of materials/i)

## E2E-WMS-21 What the stock is worth: average, first in first out and standard
script `tests/wms/E2E-WMS-21.js`, 10 steps, 2 repeats
- step 4: 12-28 02:08 2:fail 12-28 02:35 2:fail
  last wrong: the count is worth: -26 (wanted -13)

## E2E-WMS-24 Read the stock: today, on a day, and what is coming
script `tests/wms/E2E-WMS-24.js`, 11 steps, 2 repeats
- step 2: 12-28 03:44 2:fail 12-28 04:08 2:fail
  last wrong: Refresh does it now). Leave the date emp (wanted true); Refresh does it now. Forecast: on hand,  (wanted true)
- step 7: 12-28 03:55 2:error 12-28 04:19 2:error
  last wrong: Cannot read properties of null (reading 'x')
- step 8: 12-28 03:57 2:pass 12-28 04:21 2:fail
  last wrong: card Reserved Stock Lines = its list: 87 (wanted 86)
