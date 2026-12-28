# extra: flows that are not steady yet


## E2E-NEW-01 Night: activities, team figure, credit customer and sold quantity after midnight
script `tests/extra/E2E-NEW-01.js`, 9 steps, **never repeated by machine**

## E2E-NEW-02 Night: a last day, a raise, a leave and earned days that begin with the new day
script `tests/extra/E2E-NEW-02.js`, 11 steps, **never repeated by machine**

## E2E-NEW-03 Night: an entry dated tomorrow, a discount that ends today, rates and stock closing
script `tests/extra/E2E-NEW-03.js`, 8 steps, **never repeated by machine**

## E2E-NEW-04 Night: a road tax that ends today and an insurance that comes within the alert
script `tests/extra/E2E-NEW-04.js`, 8 steps, **never repeated by machine**

## E2E-NEW-05 Night: what a project has still to invoice
script `tests/extra/E2E-NEW-05.js`, 6 steps, **never repeated by machine**

## E2E-NEW-06 Night: reordering, reserving and expiry before the warehouse opens
script `tests/extra/E2E-NEW-06.js`, 9 steps, **never repeated by machine**

## E2E-NEW-07 Night: a till that was closed and a machine that stood still
script `tests/extra/E2E-NEW-07.js`, 8 steps, **never repeated by machine**

## E2E-NEW-10 Invoices and payments booked in the same second get different numbers
script `tests/extra/E2E-NEW-10.js`, 6 steps, 4 repeats
- step 1: 12-27 20:57 2:pass 12-27 21:07 2:error 12-28 07:13 3:fail 12-28 07:19 3:fail
  last wrong: the journal Bank is there to copy from: undefined (wanted true)
- step 2: 12-27 21:00 2:pass 12-27 21:14 2:error 12-28 07:18 3:error 12-28 07:25 3:error
  last wrong: "Customer / Vendor" does not offer "TEST 26DEC NEW x3b Fast Payer". It offers: No matching results New Contact
- step 3: 12-27 21:01 2:pass 12-27 21:14 2:blocked 12-28 07:18 3:blocked 12-28 07:25 3:blocked
  last wrong: "i1" is missing: the step that makes it did not work
- step 4: 12-27 21:03 2:pass 12-27 21:14 2:blocked 12-28 07:18 3:blocked 12-28 07:25 3:blocked
  last wrong: "i1" is missing: the step that makes it did not work
- step 5: 12-27 21:06 2:pass 12-27 21:14 2:blocked 12-28 07:18 3:blocked 12-28 07:25 3:blocked
  last wrong: "six" is missing: the step that makes it did not work
- step 6: 12-27 21:07 2:error 12-27 21:14 2:blocked 12-28 07:19 3:blocked 12-28 07:25 3:blocked
  last wrong: items of the sales journal: 0 (wanted 24); sales journal: debit = credit: 0 = 0 (wanted 864 = 864); customers owe: 0 (wanted 864); sold: 0 (wanted -800); tax: 0 (wanted -64); bank journal, five payments left: debit = credit: 0 = 0 (wanted 540 = 540); items of the bank journal: 0 (wanted 10)

## E2E-NEW-17 A filtered list taken out to Excel
script `tests/extra/E2E-NEW-17.js`, 6 steps, 4 repeats
- step 2: 12-27 22:40 2:fail 12-27 22:50 2:pass 12-28 08:35 3:fail 12-28 08:43 3:pass
  last wrong: five rows sorted by Total from high to low:  (wanted 1,358.02 330.55 220.00 110.00 1.09); Sum of Total 2,019.66 under the column: footer (wanted true)
- step 3: 12-27 22:40 2:skip 12-27 22:50 2:skip 12-28 08:35 3:skip 12-28 08:43 3:skip
  last wrong: the file of an export is sent to the screen by a push that this browser does not get (no download, no system message), so names, dates and status words in the file could not be read
- step 4: 12-27 22:40 2:skip 12-27 22:50 2:skip 12-28 08:35 3:skip 12-28 08:43 3:skip
  last wrong: no file could be read in this browser: that the amounts are numbers with two decimals and add up was not tested
- step 5: 12-27 22:42 2:error 12-27 22:51 2:pass 12-28 08:36 3:error 12-28 08:44 3:pass
  last wrong: locator.waitFor: Timeout 25000ms exceeded. Call log:   - waiting for locator('.sheetViewTable .control-rowHead.row-id-a4b8ac60-9f94-4282-a3cc-b670b0430096').first() to be visible

## E2E-NEW-18 A salesperson with a phone
script `tests/extra/E2E-NEW-18.js`, 8 steps, **never repeated by machine**

## E2E-NEW-19 An employee with a phone
script `tests/extra/E2E-NEW-19.js`, 7 steps, **never repeated by machine**

## E2E-NEW-20 A warehouse clerk with a phone
script `tests/extra/E2E-NEW-20.js`, 7 steps, **never repeated by machine**

## E2E-NEW-21 Five jobs in Simplified Chinese
script `tests/extra/E2E-NEW-21.js`, 9 steps, 3 repeats
- step 2: 12-27 22:53 2:pass 12-28 08:46 3:pass 12-28 08:55 3:fail
  last wrong: activity saved: [] (wanted true)
- step 5: 12-27 22:56 2:pass 12-28 08:50 3:fail 12-28 08:59 3:fail
  last wrong: paid window: ["付款金额: Please fill in 付款金额"] (wanted true); Payment Status: Not Paid (wanted Paid); Amount Due: 220.00 (wanted 0); 已付款: false (wanted true)
- step 8: 12-27 23:00 2:fail 12-28 08:53 3:fail 12-28 09:02 3:fail
  last wrong: every new field and button has a Chinese name: still English: Leads › button Launch Plan (wanted true)

## E2E-NEW-22 An order with 100 lines
script `tests/extra/E2E-NEW-22.js`, 8 steps, 4 repeats
- step 1: 12-27 23:01 2:error 12-27 23:04 2:error 12-28 09:05 3:pass 12-28 09:23 3:pass
  last wrong: "Invoicing Policy" does not offer "Ordered quantities". It offers: 订购数量
- step 2: 12-27 23:02 2:error 12-27 23:04 2:error 12-28 09:07 3:pass 12-28 09:24 3:pass
  last wrong: locator.click: Timeout 10000ms exceeded. Call log:   - waiting for getByText('Import', { exact: true }).last()
- step 3: 12-27 23:02 2:blocked 12-27 23:04 2:blocked 12-28 09:12 3:fail 12-28 09:30 3:fail
  last wrong: operation lines: 5 (wanted 100); reserved A: 0 (wanted 150); reserved B: 0 (wanted 100); Status: Draft (wanted Ready)
- step 4: 12-27 23:02 2:blocked 12-27 23:04 2:blocked 12-28 09:21 3:fail
  last wrong: Status: Draft (wanted Done); On Hand: 200.000000 (wanted 50); On Hand: 200.000000 (wanted 100)
- step 5: 12-27 23:02 2:blocked 12-27 23:04 2:blocked
  last wrong: "order" is missing: the step that makes it did not work
- step 6: 12-27 23:02 2:blocked 12-27 23:04 2:blocked
  last wrong: "invoice" is missing: the step that makes it did not work
- step 7: 12-27 23:02 2:blocked 12-27 23:04 2:blocked
  last wrong: "order" is missing: the step that makes it did not work
- step 8: 12-27 23:02 2:blocked 12-27 23:04 2:blocked
  last wrong: "invoice" is missing: the step that makes it did not work

## E2E-NEW-23 Names and numbers nobody expects
script `tests/extra/E2E-NEW-23.js`, 10 steps, 2 repeats
- step 1: 12-27 23:07 2:fail 12-28 09:38 3:fail
  last wrong: the name shown in pickers and on documents keeps the backslash: "TEST 26DEC NEW x3 O'Brien \"Big\" & Sons 50%" (wanted true)

## E2E-NEW-25 Company switch: a purchase above the approval limit
script `tests/extra/E2E-NEW-25.js`, 9 steps, **never repeated by machine**

## E2E-NEW-26 Company switch: a customer over the credit limit
script `tests/extra/E2E-NEW-26.js`, 9 steps, **never repeated by machine**

## E2E-NEW-27 Company switch: confirmed sales orders are locked
script `tests/extra/E2E-NEW-27.js`, 8 steps, **never repeated by machine**

## E2E-NEW-28 Company switch: confirmed purchase orders are locked
script `tests/extra/E2E-NEW-28.js`, 8 steps, **never repeated by machine**

## E2E-NEW-29 A whole month of a small furniture maker
script `tests/extra/E2E-NEW-29.js`, 17 steps, 3 repeats
- step 1: 12-27 23:29 2:pass 12-27 23:59 2:pass 12-28 09:59 3:error
  last wrong: Cannot read properties of undefined (reading 'Suspense Account')
- step 4: 12-27 23:35 2:pass 12-28 00:04 2:pass 12-28 10:03 3:error
  last wrong: "Journal" does not offer "TEST 26DEC NEW x3 month purchases". It offers: No matching results New Journal

## E2E-NEW-30 Work that is broken off
script `tests/extra/E2E-NEW-30.js`, 10 steps, 1 repeats
- step 9: 12-28 00:35 2:fail
  last wrong: offline the app says that it could not save: no message at all within 10 s [] (wanted true)

## E2E-NEW-31 A quotation goes out by e-mail and the customer signs it
script `tests/extra/E2E-NEW-31.js`, 12 steps, **never repeated by machine**

## E2E-NEW-32 Request, order and reminder go to a vendor by e-mail
script `tests/extra/E2E-NEW-32.js`, 10 steps, **never repeated by machine**

## E2E-NEW-33 Invoice, receipt, payment reminder and statement go to a customer by e-mail
script `tests/extra/E2E-NEW-33.js`, 11 steps, **never repeated by machine**

## E2E-NEW-34 An e-invoice from the first refusal to Valid, with a credit note and a cancellation
script `tests/extra/E2E-NEW-34.js`, 11 steps, **never repeated by machine**

## E2E-NEW-35 LHDN checks a tax number, and a foreign vendor's bill becomes a self-billed e-invoice
script `tests/extra/E2E-NEW-35.js`, 7 steps, **never repeated by machine**

## E2E-NEW-36 Receipt by e-mail, e-invoices of single till orders and the consolidated e-invoice of a shop
script `tests/extra/E2E-NEW-36.js`, 14 steps, **never repeated by machine**

## E2E-NEW-37 An applicant gets a confirmation, an invitation and, in another case, a refusal by e-mail
script `tests/extra/E2E-NEW-37.js`, 9 steps, **never repeated by machine**

## E2E-NEW-38 The fleet manager writes to the drivers
script `tests/extra/E2E-NEW-38.js`, 7 steps, **never repeated by machine**
