# purchase: flows that are not steady yet


## E2E-PUR-13 The vendor wants a deposit before he delivers
script `tests/purchase/E2E-PUR-13.js`, 7 steps, 4 repeats
- step 4: 12-27 13:31 2:pass 12-27 17:53 2.4:pass 12-28 02:42 3:fail 12-28 02:47 3:pass
  last wrong: amount offered:  (wanted 300); payment: false · Payment Amount: Please fill in Payment Amount · Please fill in the record correctly (wanted saved); Payment Status: Not Paid (wanted Paid); Amount Due: 300.00 (wanted 0)
- step 7: 12-27 13:33 2:pass 12-27 17:55 2.4:pass 12-28 02:44 3:fail 12-28 02:49 3:pass
  last wrong: Payment Status: Not Paid (wanted Paid)

## E2E-PUR-14 More comes than ordered, or the bill says something else
script `tests/purchase/E2E-PUR-14.js`, 8 steps, 4 repeats
- step 1: 12-27 13:36 2:pass 12-27 13:59 2:fail 12-27 18:01 2.4:pass 12-28 02:52 3:pass
  last wrong: Status: Ready (wanted Done)
- step 5: 12-27 13:47 2:fail 12-27 18:07 2.4:pass 12-28 02:58 3:pass
  last wrong: Status: Ready (wanted Done); Received Qty: 8.00 (wanted 10); To Bill: -2.00 (wanted 0)
- step 6: 12-27 13:54 2:fail 12-27 18:11 2.4:pass 12-28 03:01 3:pass
  last wrong: Status: Waiting (wanted Ready); Status: Ready (wanted Done); Billing Status: Nothing to Bill (wanted Waiting Bills)

## E2E-PUR-18 What did we spend, and which vendor delivers on time
script `tests/purchase/E2E-PUR-18.js`, 11 steps, 3 repeats
- step 9: 12-27 14:41 2:pass 12-28 03:38 3:fail 12-28 03:49 3:pass
  last wrong: Open requests 1 higher: 62 -> 62 (others work at the same time) (wanted true)
- step 11: 12-27 14:43 2:pass 12-28 03:39 3:fail 12-28 03:51 3:fail
  last wrong: Open requests back: 62 (wanted 61)
