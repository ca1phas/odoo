# finance: flows that are not steady yet


## E2E-FIN-01 A new branch gets its accounts, journals and bank account
script `tests/finance/E2E-FIN-01.js`, 10 steps, 3 repeats
- step 4: 12-26 15:56 2:fail 12-26 16:06 2:fail 12-27 23:01 3:pass
  last wrong: Bank Account is offered on the new form: "Bank Account" does not offer "515245439086". It offers: No matching results New Bank Account (wanted true)
- step 9: 12-26 15:59 2:fail 12-26 16:09 2:pass 12-27 23:05 3:pass
  last wrong: the same number once more: NO PROOF of a refusal: no error, no message, no window text (wanted refused /This holder already has an account with this number/i)

## E2E-FIN-04 Reconcile the bank statement of the month
script `tests/finance/E2E-FIN-04.js`, 13 steps, 3 repeats
- step 1: 12-26 16:26 2:fail 12-26 16:51 2:pass 12-27 23:28 3:pass
  last wrong: Status: Draft (wanted Posted); Number: Draft (wanted /^MYQFF\/2026\/\d{5}$/)
- step 4: 12-26 16:31 2:fail 12-26 16:54 2:pass 12-27 23:31 3:pass
  last wrong: Proposal: Nothing open of this partner has or adds up to this amount. (wanted /add up to exactly this amount/); Bank Reconciliation Lines: no lines (wanted [{"Kind":"Document","Document":"MYQFF/2026/00001"},{"Kind":"Document","Document":"Draft"}])
- step 5: 12-26 16:36 2:fail 12-26 16:55 2:pass 12-27 23:32 3:pass
  last wrong: Is Reconciled: off (wanted on); Residual Amount: 324.00 (wanted the rule in the script); the message counts 6 transactions: 2026-12-26 16:31:27 | done | TRF ADVANCE | - 2026-12-26 16:31:40 | done | | 5 bank transactions reconciled. Left alone: TRF INVOICES (no lines yet). (wanted true); Payment Status: Not Paid (wanted Paid); Amount Due: 108.00 (wanted the rule in the script); Payment Status: Not Paid (wanted Paid); 
- step 7: 12-26 16:38 2:pass 12-26 16:55 2:error 12-27 23:33 3:pass
  last wrong: "Document" does not offer "MYQFF/2026/00007". It offers: nothing
- step 10: 12-26 16:44 2:fail 12-26 16:57 2:pass 12-27 23:35 3:pass
  last wrong: Is Reconciled: off (wanted on); Residual Amount: 324.00 (wanted the rule in the script); Bank Reconciliation Lines: no lines (wanted [{"Kind":"Document","Document":"MYQFF/2026/00001","Status":"Applied"},{"Kind":"Document","Document":"Draft","Status":"Ap); Payment Status: Not Paid (wanted Paid); Amount Due: 108.00 (wanted the rule in the script)
- step 12: 12-26 17:01 2:fail 12-27 23:37 3:pass
  last wrong: Balance: -577.50 (wanted -478)

## E2E-FIN-07 The customer was charged too little: debit notes
script `tests/finance/E2E-FIN-07.js`, 7 steps, 3 repeats
- step 1: 12-26 17:37 2:pass 12-26 17:45 2:error 12-28 00:05 3:pass
  last wrong: page.goto: Page crashed Call log:   - navigating to "https://www.nocoly.com/worksheet/6aa8a3b34a22ad87b728c4fe/view/6aa8a3b34a22ad87b728c502", waiting until "domcontentloaded"
- step 2: 12-26 17:37 2:pass 12-26 17:45 2:blocked 12-28 00:06 3:pass
  last wrong: "d1" is missing: the step that makes it did not work
- step 3: 12-26 17:39 2:pass 12-26 17:45 2:blocked 12-28 00:07 3:pass
  last wrong: "inv" is missing: the step that makes it did not work
- step 4: 12-26 17:39 2:pass 12-26 17:45 2:blocked 12-28 00:07 3:pass
  last wrong: "d1" is missing: the step that makes it did not work
- step 5: 12-26 17:41 2:pass 12-26 17:45 2:blocked 12-28 00:09 3:pass
  last wrong: "inv" is missing: the step that makes it did not work
- step 6: 12-26 17:43 2:pass 12-26 17:45 2:error 12-28 00:12 3:pass
  last wrong: Cannot read properties of undefined (reading 'lori')
- step 7: 12-26 17:45 2:error 12-26 17:45 2:blocked 12-28 00:13 3:pass
  last wrong: "inv" is missing: the step that makes it did not work

## E2E-FIN-08 A deposit, an overpayment and a payment that fails
script `tests/finance/E2E-FIN-08.js`, 10 steps, 3 repeats
- step 5: 12-26 17:52 2:pass 12-28 00:18 3:error 12-28 00:32 3:error
  last wrong: No button "Add" on this record. Buttons: Pay, Send, Credit Note, Send To MyInvois, Generate a Payment Link, Send Reminder, Debit Note, Schedule Activity, Launch Plan, Reset to Draft
- step 6: 12-26 17:53 2:pass 12-28 00:21 3:fail 12-28 00:35 3:fail
  last wrong: Payment Amount proposed: 108.00 (wanted 24); Payment Status: Partially Paid (wanted Paid); Amount Due: 78.00 (wanted the rule in the script); credit left to the customer: 0 (wanted -6)
- step 8: 12-26 17:56 2:pass 12-28 00:26 3:fail 12-28 00:40 3:fail
  last wrong: journal entries of the payment: 1 (wanted 0)
- step 10: 12-26 17:57 2:pass 12-28 00:27 3:error 12-28 00:41 3:error
  last wrong: locator.waitFor: Timeout 15000ms exceeded. Call log:   - waiting for locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText('PZKGLD/2026/00021').last() to be visible

## E2E-FIN-10 The cash box of the day: receipts rounded to 5 sen, small costs, the count
script `tests/finance/E2E-FIN-10.js`, 10 steps, 3 repeats
- step 8: 12-26 21:05 2:fail 12-28 00:59 3:fail
  last wrong: payments made: 7 (wanted 2)

## E2E-FIN-11 Instalments and a discount for paying early
script `tests/finance/E2E-FIN-11.js`, 11 steps, 2 repeats
- step 1: 12-26 18:02 2:fail 12-28 01:02 3:pass
  last wrong: dates of the example written DD/MM/YYYY: 26 Dec 2026 (wanted true)
- step 5: 12-26 18:08 2:fail 12-28 01:07 3:pass
  last wrong: proposed for a day after the discount days: 1,058.40 (wanted 1080); it asks what to do with the 21.60: Payment Difference Handling is not shown (wanted true)

## E2E-FIN-14 Chase a late customer until the debt is paid or written off
script `tests/finance/E2E-FIN-14.js`, 12 steps, 3 repeats
- step 5: 12-27 12:38 2:pass 12-27 12:58 2:fail 12-28 01:54 3:pass
  last wrong: the payment: undefined (wanted -200)
- step 7: 12-27 12:39 2:pass 12-27 12:59 2:fail 12-28 01:54 3:pass
  last wrong: payment: NOCOLY SDN. BHD. 11-02, Jalan Austin Heights 8/5, Taman Mount Austin, 81100 Johor Bahru, Johor, Malaysia Registration No. 202601022254 · TIN C<phone> Statem (wanted contains "PRKXNY/2026/00040")
- step 10: 12-27 12:44 2:fail 12-27 13:02 2:pass 12-28 01:57 3:pass
  last wrong: Payment Status: Not Paid (wanted Paid)
- step 11: 12-27 12:46 2:error 12-27 13:04 2:pass 12-28 01:58 3:pass
  last wrong: locator.waitFor: Timeout 15000ms exceeded. Call log:   - waiting for locator('.hap-select-dropdown:visible, .hap-popover:visible, .rc-trigger-popup:visible, .hap-trigger-popup:visible, body > div:visible').getByText('FHWUX/2026/00001').last() to be visible
- step 12: 12-27 12:49 2:fail 12-27 13:04 2:fail 12-28 01:59 3:pass
  last wrong: the payment: undefined (wanted -200)

## E2E-FIN-17 The SST return for two months and its closing entry
script `tests/finance/E2E-FIN-17.js`, 11 steps, 5 repeats
- step 3: 12-27 13:50 2:fail 12-27 14:00 2:fail 12-27 17:39 2.3:pass 12-27 17:58 2.3:pass 12-28 02:31 3:pass
  last wrong: Total: 318.00 (wanted 108)
- step 5: 12-27 17:46 2.3:fail 12-27 18:01 2.3:error 12-28 02:34 3:pass
  last wrong: No button "Validate" on this record. Buttons: Propose Again, Delete Transaction
- step 6: 12-27 17:46 2.3:fail 12-27 18:01 2.3:fail 12-28 02:34 3:pass
  last wrong: box 11c 8%: value against step 1: 1000 (wanted 1500); box 11c 8%: tax against step 1: 80 (wanted 120); box 12: tax against step 1: 140 (wanted 180); box 14: tax against step 1: 132 (wanted 172); box 16: tax against step 1: 132 (wanted 172)

## E2E-FIN-18 The reports at the end of the month
script `tests/finance/E2E-FIN-18.js`, 13 steps, 3 repeats
- step 8: 12-27 14:20 2:fail 12-27 14:42 2:fail 12-28 02:54 3:pass
  last wrong: dy 2026-12-27 14:41:28 (before 2026-12-27 14:41:01); Compute: no error: ; computed anew: Ready 2026-12-27 14:41:55 (before 2026-12-27 14:40:37); Compute: no error: ; computed anew: Ready 2026-12-27 14:42:21 (before 2026-12-27 14:41:28); inc
