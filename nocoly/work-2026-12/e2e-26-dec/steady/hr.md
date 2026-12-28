# hr: flows that are not steady yet


## E2E-HR-04 The company on paper: working week, departments, jobs and lists
script `tests/hr/E2E-HR-04.js`, 10 steps, 3 repeats
- step 3: 12-27 17:24 2:error 12-27 17:33 2:pass 12-28 04:19 3:pass
  last wrong: "Work Address" does not offer "NOCOLY SDN. BHD.". It offers: New Contact
- step 8: 12-27 17:27 2:error 12-27 17:36 2:pass 12-28 04:21 3:pass
  last wrong: "Expected Degree" does not offer "TEST 26DEC HR x2 Skills Certificate". It offers: No matching results Degree

## E2E-HR-05 A new employee by hand: place of work, contract and papers that expire
script `tests/hr/E2E-HR-05.js`, 11 steps, 4 repeats
- step 11: 12-27 17:44 2:fail 12-27 17:50 2:fail 12-28 04:28 3:fail 12-28 04:34 3:fail
  last wrong: in the chart under his manager: false (wanted true); under Packing: TEST 26DEC HR x3b Daniel Lim: false (wanted true); under Packing: TEST 26DEC HR x3b Erin Wong: false (wanted true)

## E2E-HR-06 Raise, next contract, promotion and a new head of department
script `tests/hr/E2E-HR-06.js`, 10 steps, 2 repeats
- step 10: 12-27 18:01 2:fail 12-28 04:40 3:fail
  last wrong: chart shows Lim, Grace, Harun: 4620,4734,-1 (wanted true)

## E2E-HR-13 Candidates who apply twice, are refused, come back or withdraw
script `tests/hr/E2E-HR-13.js`, 7 steps, 3 repeats
- step 1: 12-27 21:39 2:error 12-27 21:42 2:pass 12-28 05:35 3:pass
  last wrong: page.evaluate: TypeError: Failed to execute 'fetch' on 'Window': Failed to parse URL from /wwwapi/Worksheet/GetFilterRows     at eval (eval at evaluate (:311:30), <anonymous>:1:37)     at UtilityScript.evaluate (<anonymous>:313:16)
- step 2: 12-27 21:39 2:blocked 12-27 21:42 2:pass 12-28 05:35 3:pass
  last wrong: "a" is missing: the step that makes it did not work
- step 3: 12-27 21:40 2:blocked 12-27 21:43 2:pass 12-28 05:36 3:pass
  last wrong: "a" is missing: the step that makes it did not work
- step 4: 12-27 21:40 2:blocked 12-27 21:44 2:pass 12-28 05:36 3:pass
  last wrong: "a" is missing: the step that makes it did not work
- step 5: 12-27 21:40 2:blocked 12-27 21:44 2:pass 12-28 05:36 3:pass
  last wrong: "a" is missing: the step that makes it did not work
- step 6: 12-27 21:40 2:blocked 12-27 21:45 2:pass 12-28 05:37 3:pass
  last wrong: "oper" is missing: the step that makes it did not work

## E2E-HR-19 Who is off, who waits, what is left: the time off figures
script `tests/hr/E2E-HR-19.js`, 7 steps, 4 repeats
- step 7: 12-27 22:46 2:fail 12-27 22:54 2:fail 12-28 06:33 3:fail 12-28 06:41 3:fail
  last wrong: card of 20/09/2027 under To Approve: 0 (wanted 1); card of 06/09/2027 under Approved: 0 (wanted 1); card of 27/09/2027 under Refused: 0 (wanted 1); each card says which type of time off it is: [] (wanted true)

## E2E-HR-20 Recruitment and expenses in figures
script `tests/hr/E2E-HR-20.js`, 8 steps, 4 repeats
- step 1: 12-27 22:57 2:fail 12-27 23:10 2:fail 12-28 06:43 3:fail 12-28 06:54 3:fail
  last wrong: Applications = today's applications of the list: 11 (wanted 9)
