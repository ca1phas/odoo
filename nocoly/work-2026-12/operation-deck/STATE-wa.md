# wa: Purchase, Inventory, Invoicing, Expenses (25 December 2026, stopped at about 15:45 app time because the machine was overloaded)
**All four are written, resolved (150 actions, no wrong name) and in `wa/dist/bundle.js`.** Nothing pushed. No record made in EMS, no button pressed that writes; two new-record windows were opened from the cards and closed without saving. Browser gc is closed.

## To merge into plugin
- Copy `wa/src/modules/{purchase,inventory,invoicing,expenses}.js` and `wa/src/modules/dash/{strip,parts,purchase,inventory,invoicing,expenses}.js`.
- `src/modules/index.js`: import purchase, inventory, invoicing, expenses. `src/modules/dash/index.js`: purchaseRfqs, inventoryOverview, accountingDashboard, myExpenses (wc has entries of its own there: keep both).
- Then `resolve.mjs`, because `src/gen/map.js` is made anew. No other engine file was changed. Three wishes in ENGINE-WISHES.md matter for the look; the module files already carry `if` and `dot: 2` for them.

## What was checked
| Module | Screens | Numbers compared with the app |
|---|---|---|
| purchase | 44 with forms, no fault, last bundle | 10 of 10 counters equal their lists; 172 orders, RM 101,864.78; To Bill and pricelists by count |
| inventory | 99 with forms, no fault, last bundle | 27 of 27 numbers on the overview equal their lists; 11 list totals equal the app's views |
| invoicing | 106 without forms, no fault, but **before the last small edits**; about 25 forms opened and looked at | 62 of 63 counts on the dashboard equal their lists (the other: a draft was added while testing); 12 list totals equal the app's views; Invoice Analysis RM 1,172,843.38 equals the invoices |
| expenses | 38 without forms, no fault, before the last small edits; 3 forms looked at | the strip's 3 amounts equal their lists |
34 values on five forms equal `api.get`. After the last edits only the dashboard, Customer Payments and My Expenses were opened again.

## Left (needs a browser)
1. `check.mjs --module invoicing` and `--module expenses` with forms, once.
2. After the engine wishes: look again at Physical Inventory, Replenishment, Invoices (due dates of paid documents), Requests for Quotation (deadlines of cancelled ones).
3. Press the numbers of the Accounting Dashboard once more: *Paid In / Paid Out* were split after the last full comparison.

## Doubtful
- Slow while the machine was loaded (6-11 s): pivots and graphs of Moves History, Moves Analysis, Valuation, calendar of all Transfers. They read up to 4,000 rows; Moves History has about 5,000, so its pivot counts the first 4,000 and says so.
- A sum in a list foot covers the rows of the page, and shows a dash when currencies are mixed; the dashboard shows MYR. *Total (MYR)* and *Amount Due (MYR)* are optional columns for that.
- Unpaid on a journal card counts invoices and receipts; credit notes have their own line (Odoo subtracts them), so that each number equals one list.
- The app's own view *To Bill* lists 29 lines more than the page: their To Bill is empty.
- The two *Delete* buttons of the app (Delete Expense, Delete Transaction) are hidden here, as DECK-SPEC section 2 asks.
- Not in EMS, so not in the menus: purchase agreements, settings, tax groups, multi-ledger, secure entries, zip prefixes. *Run Scheduler* was left out on purpose.
- Not tested with a restricted role.

Helpers: `tmpwa/` (`build.sh`, `chk.sh <module>`, `drive.sh <seconds>` with a snippet on stdin, `vt.py` compares totals with views, `shots/`).
