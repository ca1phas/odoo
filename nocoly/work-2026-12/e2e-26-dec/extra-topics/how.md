# Never tested before: how these topics can be tested (26 December 2026)

Topics with their ids: `old/extra.md`. The other modules' worksheets, fields, buttons and automations: `sheets/<module>.md`; how they behave now: the last part of `old/<module>.md`. Use grep, these files are large.

## Night jobs (topics NEW-G1 to NEW-G8)
This test runs from Saturday 26 December until Monday 28 December 10:00, so it sees two nights. **A night flow has two halves**: the steps before `(morning)` are done on Saturday between 16:00 and 23:00, the steps that begin with `(morning)` are done on Sunday after 09:00 and read what the night did.
The whole flow is then done a second time, Sunday evening and Monday morning. So use "today" (the day of the evening) and "tomorrow", never a fixed date. Keep these flows short: 3 to 6 records in the evening, one check per job in the morning, and always one record that must **not** change.
All jobs, with the hour (UTC+8), the module, the name and the last run ("st 2" = done well):

    00:05 rep 1 every 1/1    | crm | CRM - The state of planned activities each night | 6b2e2aeaf628c04aa300bb43
    00:10 rep 1 every 1/1    | finance | Invoicing - Amount to pay, as of today | 6b162f1a7550ca82e6f634b1
    00:10 rep 1 every 1/1    | hr | Time Off - Balances that change today | 6b2aa43ee4b29d3f7d954e52
    00:10 rep 1 every 1/1    | hr | Employees - Look where everybody is each night | 6b2bb20fbecccd95cf641ec1
    00:10 rep 1 every 1/1    | crm | CRM - What the sales teams invoiced this month | 6b2e306bfde3866cd8df6e2c
    00:15 rep 1 every 1/1    | hr | Employees - Who has left is archived each night | 6b2bb222ffa867db913e2b44
    00:20 rep 1 every 1/1    | hr | Employees: update the current version each day | 6b202d77a7d279fdd1bf57a7
    00:20 rep 1 every 1/1    | finance | Invoicing - Current rates are worked out each night | 6b29fef7becccd95cf13f58f
    00:20 rep 7 every 1/7    | finance | Invoicing - Totals of accounts with many items | 6b2a78a0e4b29d3f7d770257
    00:25 rep 7 every 1/7    | finance | Analytic - Totals of accounts with many lines | 6b2a78d8becccd95cf5c32d0
    00:30 rep 7 every 1/7    | project | Project - Time spent on projects with many timesheets | 6b2a790dbecccd95cf5c941b
    00:35 rep 7 every 1/7    | master | Contacts - Total invoiced to customers with many invoices | 6b2af23de4b29d3f7df06c8d
    00:40 rep 1 every 1/1    | hr | Time Off - Accrual allocations due tonight | 6b2aaa03f628c04aa3be1ef1
    00:40 rep 1 every 1/1    | hr | Employees - Look for what ends each night | 6b2ab359becccd95cf9850e3
    00:50 rep 1 every 1/1    | service | Contracts: expiring and expired each night | 6b203a51a7d279fdd1c03310
    00:55 rep 1 every 1/1    | service | Fleet - Look for contracts that end each night | 6b2ab5dae4b29d3f7da50a80
    01:10 rep 1 every 1/1    | service | Fleet - The costs of a new month | 6b2ab88ee4b29d3f7da950c8
    01:20 rep 1 every 1/1    | finance | Invoicing - Journal entries dated later are confirmed on their day | 6b2abce8ffa867db918ac8bc
    01:40 rep 1 every 1/1    | master | Contacts - What customers with a credit limit owe, each night | 6b2ad3f7ffa867db91ab4278
    02:20 rep 1 every 1/1    | master | Products - Count what was sold, every night | 6b2ba7ecbecccd95cf4c44ef
    02:45 rep 1 every 1/1    | wms | Inventory - Old lines of long stock balances are added up | 6b2a77eebecccd95cf573feb
    02:50 rep 1 every 1/1    | project | Project - What projects have still to invoice, each night | 6b2b7e67fde3866cd80928ec
    03:40 rep 1 every 1/1    | project | Timesheets - Monthly timesheets on the first of the month | 6b2ac82cbecccd95cfbbd8f0
    04:00 rep 1 every 1/1    | pos | POS - Post the sessions each night | 6b175b417550ca82e60bb2b0
    05:30 rep 1 every 1/1    | wms | Inventory - daily replenishment run | 6afc01e0189060084722438b
    05:50 rep 1 every 1/1    | mrp | Manufacturing - Every work center's last month, each night | 6b2b887affa867db9118c36f
    06:00 rep 1 every 1/1    | wms | Inventory - daily reservation run | 6afbd2a418773a258146e446
    06:15 rep 1 every 1/1    | wms | Inventory - lot expiry alerts | 6afc4c78714186313dd53d82
    09:00 rep 1 every 1/1    | pos | Point of Sale - A session open for more than a week | 6b2b7b32f628c04aa351a17a
    13:00 rep 7 every 1/1    | hr | Expenses: statuses follow their journal entries | 6b20c127406cffbe8ab1e47e
    17:00 rep 8 every 15/8    | wms | Inventory - stock report sync | 6afc11d5714186313dd29111
    18:00 rep 1 every 1/1    | finance | Invoicing - Exchange rates come from Bank Negara Malaysia | 6b2ae8f8e4b29d3f7de2ddab
    19:00 rep 7 every 1/7    | finance | MyInvois: Document Synchronization | 6aec5e5c66b2b75000d80337
    23:45 rep 1 every 1/1    | finance | Invoicing - Close the stock valuation each night | 6b17a5b57550ca82e68ef9a6
          rep None every None/0 08:00 5 1 | wms | Inventory - refresh package contents when due | 6b0f207ecfa34af4ca2f8aa7
          rep None every None/0 08:00 1 1 | wms | Inventory - A reordering rule that was asked orders a minute later | 6b2b5e1effa867db9106ef0b
          rep None every None/0 08:00 0 3 | crm | Activity Due Reminder | 6ab10ee694093ab76bcccf21

## Two people at once (NEW-G9 to NEW-G12 … the topics "two at once" and "double press")
The tester has two windows of the same user in one script and can press in both at the same moment. Write the steps as "Window A … Window B … at the same moment". Repeat the race three times in one step (three pairs of own records), because a race shows itself only sometimes. Then count: documents, numbers, stock.

## The new year (NEW-G13 to NEW-G15)
Never use the company's own journals for documents dated 2027: their first number of the new year must stay free. Make an own sales, purchase and general journal with an own code in the flow and use only those. Orders and transfers have no such number and may be dated in 2027.
How numbers are given: worksheets Number Sequences and Number Tickets in `sheets/finance.md`. Leave types, allocations and public holidays: own ones for own employees only.

## Import and export (NEW-G16, NEW-G17)
The tester can make an Excel file with Python (openpyxl) and load it through the menu Import of a worksheet in the browser. Write the columns and rows of the file out in the step. An earlier import test: CRM-12 in `old/crm.md`, *Check an Import File* in `old/master.md`.

## Phone (NEW-G18 to NEW-G20)
HAP has own pages for phones; the tester opens EMS in a browser that acts as an iPhone. Steps as a user with a thumb would do them. Things that a phone page cannot do are a finding (gap), not a reason to use the computer page.

## Chinese (NEW-G21)
Only the test browser is switched (`nocoly/worksheets/43-language-pack.md` › 2), never the account. The dictionary is `nocoly/build/applang_zh_hans.json`.

## Big, odd, cents (NEW-G22 to NEW-G24)
These are the only flows that may make many lines (about 100, once per run).

## Company switches (NEW-G25 to NEW-G27)
Companies › the switch is turned on for some minutes at night, when nobody works, then turned back; the step before writes the old value down, the last step proves it is back. The lock dates are never touched (the Hard Lock Date can never be taken away). Each switch is a flow of its own, at most 10 steps, so that it is on for as short a time as possible.

## A whole month (NEW-G28)
One long flow (up to 20 steps) with own vendor, customer, products, employee and bank journal. Work out every account's change by hand first (put the table into `basis`), then check it in the reports (Trial Balance or General Ledger narrowed to the accounts and the partner, and the change of Profit and Loss and Balance Sheet between two readings).

## Broken-off work (NEW-G29)
Reload or close the page a moment after pressing Confirm, Validate, Create Invoice; the workflow must finish by itself or be repeatable.

## What leaves the app (NEW-G30 to NEW-G35; allowed by the owner on 26 December, 14:10)
The owner allowed exactly three things: **e-mails to his own address, the signature link of an own test order, e-invoices to LHDN's trial system (Pre-Production)**. Not allowed: any other address, the Stripe payment link, the real tax system, a message to a colleague.
- Every contact, applicant, driver or vendor that gets a mail is made in the flow and has the owner's address, written in a step as "[own address]" (the tester's tool knows it: `T.mail`). Never write the address itself.
- Before a mail goes out, the step reads the window: exactly one recipient, [own address], nothing in Cc. Before an e-invoice goes out, a step reads that the company stands on *Pre-Production* (page MyInvois Setup); if not, the flow stops there.
- As few mails as prove the job: about 15 in the whole set, once in the first test and at most once more. Every mail has "TEST 26DEC" in its subject or document name. The last step of a flow lists the mails sent (subject, minute, attachment), so that the main session can look for them in the owner's mailbox.
- What was found on 25 December about these buttons stands in `old/finance.md` (FIN-22), `old/pos.md` (POS-17), `old/sales.md`, `old/hr.md`, and in the entries "skip" of `flows/<module>.json` (not_covered).
- An own till is needed for the till flow (made in the flow); close its session at the end.
