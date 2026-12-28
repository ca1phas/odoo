# crm: flows that are not steady yet


## E2E-CRM-03 Follow up a deal with planned activities
script `tests/crm/E2E-CRM-03.js`, 13 steps, 4 repeats
- step 7: 12-27 14:28 2:error 12-27 14:42 2:pass 12-28 00:56 3:error 12-28 01:09 3:pass
  last wrong: page.waitForSelector: Timeout 45000ms exceeded. Call log:   - waiting for locator('.customFormItem') to be visible

## E2E-CRM-08 Who sells in which team, and enquiries nobody owns
script `tests/crm/E2E-CRM-08.js`, 13 steps, 3 repeats
- step 1: 12-27 15:33 2:pass 12-28 01:57 3:error 12-28 02:05 3:pass
  last wrong: "Sales Team" is not on this form now (hidden or on a closed tab)
- step 2: 12-27 15:33 2:pass 12-28 01:58 3:blocked 12-28 02:06 3:pass
  last wrong: Already in Other Teams names Klang Valley: undefined (wanted /TEST 26DEC CRM x3 Klang Valley/)
- step 3: 12-27 15:33 2:pass 12-28 01:58 3:blocked 12-28 02:06 3:pass
  last wrong: "kv" is missing: the step that makes it did not work
- step 4: 12-27 15:34 2:pass 12-28 01:58 3:blocked 12-28 02:06 3:pass
  last wrong: "kv" is missing: the step that makes it did not work
- step 5: 12-27 15:35 2:pass 12-28 01:58 3:fail 12-28 02:07 3:pass
  last wrong: Sales Team empty, or the form default of the person signed in: TEST 26DEC CRM x3 Penang (wanted true)
- step 8: 12-27 15:36 2:pass 12-28 02:01 3:fail 12-28 02:08 3:pass
  last wrong: Sales Team: TEST 26DEC CRM x3 Penang (wanted TEST 26DEC CRM x3 Klang Valley)
- step 9: 12-27 15:37 2:pass 12-28 02:02 3:fail 12-28 02:09 3:pass
  last wrong: team by hand: false · no proof: nothing happened, or no answer came · Nothing to save: the edit bar is not open (wanted saved)
- step 10: 12-27 15:38 2:pass 12-28 02:02 3:blocked 12-28 02:10 3:pass
  last wrong: "kv" is missing: the step that makes it did not work
- step 11: 12-27 15:38 2:pass 12-28 02:02 3:blocked 12-28 02:10 3:pass
  last wrong: "kv" is missing: the step that makes it did not work

## E2E-CRM-09 A stage for one team, and deals that move back and forth
script `tests/crm/E2E-CRM-09.js`, 14 steps, 4 repeats
- step 1: 12-27 15:43 2:fail 12-27 15:53 2:fail 12-28 02:14 3:fail 12-28 02:24 3:fail
  last wrong: column between Proposition and Won: Not specified | New | Qualified | Proposition | TEST UAT CRM Negotiation | Won | TEST QA Negotiation (wanted true)
