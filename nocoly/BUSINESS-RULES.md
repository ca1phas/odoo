# Business rules that prevent errors — proposed 23 December 2026

Asked for by Travis after the workflow errors of 22–23 Dec (`WORKFLOW-ERRORS-2026-12.md`). **All 69 are settled: 67 are live, 2 are not needed** (read back 24 Dec, 05:43; column *Live*). Fifty-nine were built on Travis's word and tested in the browser: eleven on 23 December (*The eleven*) and forty-eight on 24 December (*The forty-eight*). Teh Li Wei built six on 23 December at 20:34, import is off on the three stock history worksheets, and a rule Casimir added at 20:18 covers D3-04.
Every rule was designed by one agent, attacked by another, turned into HAP's stored form and counted against the live
records (23 Dec, about 18:30, and once more at 19:20). What a rule can and cannot stop: `BUILDING.md` › *Read 22–23 Dec 2026* and
*Tried 24 Dec 2026*.

69 rules kept, 7 proposals dropped or merged.

**None of them would have stopped an error of 22–23 December.** Those came from scripts that deleted records, from
optional fields left empty and from the workflows themselves; what prevents them is in `BUILDING.md` and in the *团队规矩*
tab of the artifact. These rules stop the other kind: nothing fails, and money, stock or deliveries are quietly wrong.

The proposals were read against the live app once more on 23 Dec, 23:00–23:51, by four readers; their corrections are in the tables below.

Still not tried: whether a server-checked validation also refuses a workflow's write. That is why the rules of 24 December
use the server check only where no workflow writes the fields. The column *Live records that break it* is the count made
before a rule was built.

## The eleven — built and tested on 23 December, 23:29–23:56

The user: "建这 11 条". Seven new rules, three of Casimir's rules changed, one picker filter. Each was saved alone, read back
and compared: the other rules and every field of the worksheet stayed as they were. No workflow failed or stopped because of
them (every workflow's runs from 23:29:30 to 23:54 read).

| Id | Stored as | Refused, tested in the browser | Still works, tested in the browser |
|---|---|---|---|
| D1-02 | Orders, Casimir's *A locked or cancelled order is closed for editing* `6ab0ba6ee54d2a34fa4e7fe2`: Order Lines added | S00317 (cancelled) and S00482 while Locked: no row can be added, changed or removed | S00482 unlocked: the table is open again |
| D1-03 | Order Lines, Casimir's *The unit is fixed …* `6abfa02f6f62fbbb4fe6bc18`, now *The product, the type and the unit of a line are fixed once the order is confirmed* | S00482, a saved line: type, product and unit closed | A line added to the same confirmed order: saved |
| D2-02 | Bank Reconciliation Lines, new `6b2beb9260452c88e5591f66` | An Applied line: the six fields closed, Label open | A To Apply line; an Applied one after *Unreconcile*, then *Validate* again |
| D2-03 | Invoice Lines, new `6b2bebef60452c88e5592ae2` | A line of BILL/2026/00020 (Posted): ten fields closed | A draft's quantity changed and saved; BILL/2026/00020 after *Reset to Draft*: open; confirmed again: Posted, 324.00 on both sides |
| D2-04 | Companies › Down Payment Account `6b2a9d5160452c88e555ad60`, picker filter: Active, and Type Income, Other Income or Current Liabilities | 440100 and 440400 (Payable) are not offered | 28 accounts are. The company's own value, 440400, was left as it is |
| D2-06 | Journal Items, new `6b2beb434c38d63d3e82b376`, server check | Debit 100 and Credit 100 on one line | The entry with one side each: saved and confirmed, MISC/2026/00008 |
| D2-07 | Reconciliation Models, Casimir's *An amount above zero* `6b2b1fd060452c88e555d209`: *or Amount is empty* added | An empty Amount | 2 % |
| D4-03 | Purchase Order Lines, new `6b2be903ee32e0febcf3c3bb` | A product line without a product | A note line; a line with a product (P00144) |
| D4-04 | Product Categories, new `6b2be95c3c113f177062e39b`, server check | Perpetual without an Expense Account; a create through the API too (32) | Periodic without accounts; Perpetual with an Expense Account and no Stock Valuation Account |
| D4-05 | Products, new `6b2be8deee32e0febcf3be0b` | TEST QA Widget (80 in stock): Unit closed in the form and in the list | TEST QA Bolt Kit (0): changed to Pack of 6 and back. A new product and two services, with nothing on hand yet: Unit open |
| D8-02 | POS Payment Methods, new `6b2bedf83c113f17706318f9` | Bank without a Journal | Customer Account without one |

**Two differ from the proposal.** D4-04 asks for the Expense Account only: at 23:07–23:18 the same evening Casimir made an empty
Stock Valuation Account mean the company's, so requiring it would have refused a right set-up. D2-07 went into the existing
rule instead of a required field: one small save, and the server checks it.

**What they do not stop.** The order lines' own *Batch Operation* › *Edit* still changes the product of a saved line on a
confirmed order (tried on S00482, cancelled, not saved): batch edit reads no row rules. A line opened from another
worksheet (Tasks, Analytic Lines, Purchase Order Lines) stays open on a locked order (read, not tried). After a button changes a status, a record
that is still open keeps the old rules until it is opened again.

**For the App Owner.** The company's Down Payment Account, 440400, is of Type *Payable*: give it a Type the filter allows, or
choose another account, before the first down payment invoice is posted. *TEST IL Fifo Booked* has no Expense Account and
cannot be saved until it gets one.

**To undo one:** switch the rule off (form settings › business rules). D1-02: take Order Lines out. D1-03: take Product and
Display Type out. D2-07: remove the second condition. D2-04: clear the filter. The rules as they were before are in the
session's `build/backups/rules11_*` (not committed).

## The forty-eight — built and tested on 24 December, 04:15–05:56

The user, 24 Dec, 00:06: "48 条还没有建的 确保建了不会引发错误 然后可以建 我这边 approve了". All 48 are live and were read back at 05:43.
Each was saved alone, with a backup before and a comparison after: the other rules, fields and switches of the worksheet
stayed as they were. Both sides of each were tried in the browser; only on
the one company (D2-01) nothing was saved.

**No error came from them.** Every run of the 1,188 workflows that are on was read from 04:15 to 06:04, while Casimir and Teh Li
Wei were testing in the app: six runs failed, none of them because of a rule (*What failed meanwhile*, below).

| Id | Stored as | Refused, tested in the browser | Still works, tested in the browser |
|---|---|---|---|
| D1-01 | Order Lines, rule `6b2c2e5a3c113f1770632322` | A line with a quantity and no product | A product line and a note (S00538) |
| D1-04 | Order Lines, rule `6b2c2e0dbb0a1fd6d9c5ce95` | S00275, invoiced: Unit Price and Taxes closed | Its Quantity open; S00538, not invoiced: all open |
| D1-07 | Orders, rule `6b2c2e673c113f1770632324`, server check | *Apply Discount*, 150 % | 10 %: total 243.00 |
| D1-08 | Orders, rule `6b2c2e4dbb0a1fd6d9c5cea3` | S00538 confirmed: Warehouse closed | The same order as a quotation: open |
| D2-01 | Companies › Partner, required | A new company without it (not saved) | The one company has it; nothing was changed on it |
| D2-05 | Journals › Default Account, picker filter | 440100 and the receivable accounts are not offered | TEST QA Journal saved with 510000 Trade Income |
| D2-08 | Bank Reconciliation Lines › Account, picker filter | 510900, archived, is not offered | A bank charge of 10.00 written off on 631300: reconciled, residual 0.00 |
| D3-01 | Expenses › Employee and Category, required | Neither, or no category | Both, without a price |
| D3-05 | Activity Plan Steps, Casimir's *Show assignee for Default User* `6ab21129805aef703286eb85`: Assigned To required | *Default User* and nobody named | *Manager* and nobody named |
| D3-06 | Projects, rule `6b2c2d1360452c88e5594301` | 10 January to 1 January | 10 to 31 January 2027 |
| D3-08 | Tasks, rule `6b2c2d7960452c88e5594307` | A task with 3 hours without its project | The task on another project, and back |
| D4-01 | Purchase Orders, rule `6b2c2db9ee32e0febcf40eb9` | No unlink and no picking of existing lines on a request | A new line, and Delete on a line |
| D4-02 | Purchase Order Lines, rule `6b2c2dc54c38d63d3e82d908` | A saved line: Display Type and Order Reference closed | A new line can choose its type |
| D4-06 | Reordering Rules, rule `6b2c2d924c38d63d3e82d8fe` | *Snooze* › Custom without a day | Until 15 January 2027 |
| D4-07 | Purchase Order Lines, rule `6b2c2dd13c113f177063230e` | A section shows no product, quantity or price | A product line shows them |
| D4-08 | Purchase Orders, rule `6b2c2df4ee32e0febcf40ed4` | P00024, dropship: saving without the address; Deliver To closed | P00144, a normal request: no address shown |
| D4-10 | Purchase Orders, rule `6b2c2e01ee32e0febcf40ed6` | P00032, confirmed: Deliver To closed | P00144, a request: open |
| D5-06 | Transfer › Operations, *allow unlinking* off (field setting) | No unlink on a ready or a draft transfer | New Stock Move; a wrong line set to 0; WH/INT/01925 validated |
| D5-07 | Stock Moves, rule `6b2c2eecbb0a1fd6d9c5ceb7` | An operation of WH/OUT/01887, Ready: Transfer closed | Its Demand open |
| D6-01 | Manufacturing Orders, rule `6b2c2bf74c38d63d3e82d8ac` | 0 and −1 | 0.5 (WH/MO/00099) |
| D6-02 | Bills of Materials, rule `6b2c2c043c113f17706322ae` | 0 and −1 | 2, then back to 1 |
| D6-03 | Manufacturing Components, rule `6b2c2c0f60452c88e55942a6` | −1 | 2 |
| D6-04 | BoM Lines, rule `6b2c2c1a60452c88e55942b0`, server check | −1 | 0, then back to 2 |
| D6-05 | Manufacturing Orders › Bill of Material, picker filter; workflow `6b200c3e7550ca82e61f0a0a` (Travis's), step *Its first active bill of materials*: BoM Type and empty Product Variant added, published 04:37 | TEST QA Bolt Kit, whose bill is a kit: nothing offered, nothing filled in | TEST QA Kit: only its own bill, filled in by itself (WH/MO/00104) |
| D6-06 | Repair Parts, rule `6b2c2c3a3c113f17706322cd` | −1 | 1 (WH/RO/00006) |
| D6-07 | Work Centers, rule `6b2c2c46ee32e0febcf40e8e` | 0 and −50 | 120, then back to 100 |
| D6-08 | Work Orders, rule `6b2c2c52ee32e0febcf40e94` | A finished work order: both fields closed | A ready one: open |
| D6-09 | Manufacturing Components, Repair Services: switches 36, 26, 37 off | No copy in a component's menu | A component added by hand (WH/MO/00104) |
| D7-01 | Time Off, rule `6b2c2caa3c113f17706322e4` | An end before the start | 24 to 25 February 2027 |
| D7-02 | Multiple Requests, rule `6b2c2ce060452c88e55942f1` | 0 days | 0.5 day for one employee, generated and approved |
| D7-03 | Allocations, rule `6b2c2cfe60452c88e55942fb` | 0, −2 and nothing | 0.5 day |
| D7-04 | Allocations, rule `6b2c2cb53c113f17706322e7` | 1 January 2027 to 31 December 2026 | 1 January to 31 December 2027 |
| D7-05 | Mandatory Days, rule `6b2c2c9f4c38d63d3e82d8e2`, server check | 31 to 28 December | One day |
| D7-06 | Employee Versions, rule `6b2c2ccb60452c88e55942ea` | An end without a start; a start after the end | 20 December 2026 to 19 December 2027 |
| D7-07 | Accrual Milestones, rule `6b2c2cd54c38d63d3e82d8e8` | Rate 0 | 0.5, then back to 1 |
| D7-08 | Employees › Related User, no duplicates | Travis's user on a second employee | The employee who has it saved again; an empty one saved |
| D7-09 | Time Off, rule `6b2c2d083c113f17706322fc` | 14:00 to 10:00; afternoon to morning of one day | 10:00 to 14:00; one morning |
| D8-01 | POS Configs, rule `6b2c2ef860452c88e5594321` | A new shop without journal and customer | TEST QA Shop saved with another receipt text |
| D8-03 | POS Configs › Closing Journal, picker filter | Only active sales journals are offered | TEST QA Shop saved |
| D8-04 | POS Payment Methods › Journal, picker filter | *Sales* finds nothing | TEST QA Cash saved with Cash |
| D8-05 | Sessions, Cash Moves: switches 10, 13 off; POS Payments: 10, 13, 36, 26, 37 off | No New button on the three | POS/2026/00071 from open to close: a sale of 100.00, cash out 10.00, difference 0.00 |
| D8-06 | Sessions, rule `6b2c2f03ee32e0febcf40efb` | In progress and closed: shop and opening cash closed | Before the opening is confirmed: open |
| D8-07 | POS Configs, rule `6b2c2f16ee32e0febcf40f00` | Current Session closed | Filled when the session opens, empty after it closes |
| D8-09 | POS Orders › Session, picker filter | Only the two sessions in progress are offered | The till's order went into its session |
| DEL-01 | Delete and Batch delete off on 10 worksheets | BILL/2026/00020, posted: no Delete in its menu | A quotation made by mistake: *Cancel*, S00554 Cancelled |
| DEL-02 | The same on 37 worksheets | TEST QA Widget: no Delete, only *Archive* | A contact entered twice, archived: gone from *Contacts* |
| DEL-03 | The same on 11 worksheets | The list Order Lines: no Delete on a line | A line taken out of a draft bill in its form; the bill confirmed, reset and confirmed again |
| DEL-04 | Batch edit off on 27 worksheets | Two posted bills selected: no *Edit* | A quantity typed in the table of a request (P00144) |

**What differs from the proposals, and why**

- *Form check only* for D6-01, D6-02, D6-03, D6-06, D6-07, D7-01, D7-02, D7-04, D7-06 and D7-07. The proposals asked for the
  server check too. Workflows or scripts write those fields, and whether a server-checked rule refuses a workflow's write is
  still not tried, so a rule that only the form reads cannot make a run fail. The server check stays where no workflow writes
  the fields: D1-07, D6-04, D7-05.
- D1-01 asks for the product only: a product without a unit would leave the person stuck, and the workflows fill the unit.
- D1-08 and D4-10 are rules of their own that close the field only when it is filled: 19 confirmed orders have no warehouse
  yet and must still be able to get one.
- D3-01 is *Required* on the two fields, so that it also holds in a list cell.
- D5-06 was built as a rule at 04:29, and that took *New Stock Move* away too. It was switched off at 04:32 (*ZZ obsolete –
  Inventory: an operation stays on its transfer* `6b2c2f3860452c88e559432c`) and the field setting used instead.
- D6-05 leaves the product out of the filter while no product is chosen, so that the list is not empty.
- D8-03: somebody else changed the filter after it was built: *Miscellaneous* was in it at 04:44 and out again at 04:51. It
  means the same now: active, Type Sales.
- DEL-04 also covers Bank Reconciliation Lines. Before it was built, batch edit was tried on BILL/2026/00019 and 00020, both
  posted: HAP changed their Delivery Date although the rule closes that field. Emptied again.

**What a Delete switch does and does not stop** (tried on 24 December). The entry is gone from the row menu, the toolbar and
the record's own menu, for administrators too. hap-cli, the MCP and workflows still delete, so the colleagues' clean-up
scripts go on working. *Data Management* (the first entry in the list of all views, administrators only) still deletes, and
there no rule, required field or read-only field counts.

**A role to know about.** Somebody with only the *Accountant* role is offered no employee on a new expense, because that role
cannot read Employees; with the *Employee* role as well, the list is there. Without an employee *Submit* refused the expense
before, too.

**What failed meanwhile** (six runs, 04:15–06:04, none because of a rule; none at all after 05:44): 04:47:29 and 04:47:31 *Inventory Sub - A line changed
by hand* and *allocate stock*, both new or changed that night: a scrap wrote its line before the line had its operation.
04:55:41 *Apply*, 04:56:30 *Detailed Quantity in Move Unit* and 04:57:16 *An invoice line books its cost of goods sold*: UAT
Display Cabinet was made by a script without a unit; it has one now. 05:33:36 *reserve after confirmation*: WH/MO/00119 was
made by a script without an operation type.

**To undo one:** switch the rule off, clear the filter or the tick, or switch the function on again (worksheet settings ›
feature switches). D3-05: take *required* out of Casimir's rule. D6-05: the workflow's version of 14 December is in its
history. What was there before is in the session's `build/backups/rules48_*` (not committed).

## The whole app

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| DEL-01 | Yes, built 24 Dec 05:32 | 10 worksheets | Documents are cancelled, not deleted | Feature switches Delete, Batch delete off on: Orders, Purchase Orders, Invoices, Payments, Manufacturing Orders, Repair Orders, Transfer, Batch Transfers, Landed Costs, Time Off. | 0: a switch judges no record. Delete would disappear from the menus on about 2,050 documents. Since 22 December 1,402 documents of these 11 worksheets were deleted under a person's account, 385 of them confirmed, posted, paid, done or approved (recycle bins re | – | sale_order.py:1047, purchase_order.py:414, account_move_line.py:1996, mrp_production.py:1462, repair.py:425, stock_move.py:2361, stock_scrap.py:121, hr_expense.py:816, hr_leave.py: |
| DEL-02 | Yes, built 24 Dec 05:32 | 37 worksheets | Master data is archived, not deleted | Feature switches Delete, Batch delete off on: Contacts, Companies, Products, Product Variants, Units & Packagings, Pricelists, Taxes, Chart of Accounts, Journals, Payment Terms, Fiscal Positions, Currencies, Bank Accounts, Employees, Employee Versions, Departments, Job Positions, Working Schedules, Time Off Types, Accrual Plans, Warehouses, Locations, Operation Types, Routes, Bills of Materials, Work Centers, Equipment, Maintenance Teams, Projects, Analytic Accounts, Vehicles, Models, POS Configs, POS Payment Methods, Productivity Losses, Attributes, Attribute Values. | 0: a switch judges no record. | – | required links with restrict: hr_leave.py:154, product_product.py:725, partner.py:808, account_account.py:1165, account_tax.py:5185, mrp_bom.py:364, maintenance.py:215 |
| DEL-03 | Yes, built 24 Dec 05:32 | 11 worksheets | Ledger records and document lines are not deleted from their own lists | Feature switches Delete, Batch delete off on: Journal Items, Reconciliations, Stock, Stock Ledger, Valuation Adjustments, Sessions, Cash Moves, Counted by Method, Order Lines, Invoice Lines, Stock Move Lines. | 0: a switch judges no record. | – | account_move_line.py:1996, stock_quant.py:371, pos_payment_views.xml:7 |
| DEL-04 | Yes, built 24 Dec 05:24 | 27 worksheets | Confirmed and posted documents are not changed by batch edit | Feature switches Batch edit off on: Orders, Order Lines, Purchase Orders, Purchase Order Lines, Invoices, Invoice Lines, Journal Items, Payments, Manufacturing Orders, Manufacturing Components, Repair Orders, Repair Parts, Transfer, Stock Moves, Stock Move Lines, Expenses, Time Off, Allocations, POS Orders, POS Order Lines, POS Payments, Bank Transactions, Analytic Lines, Unbuild Orders, Scrap, Landed Costs, Bank Reconciliation Lines. | No record becomes impossible to save. Lost: changing one field on many selected documents at once (for example the salesperson of ten quotations). Kept: typing in a list cell, typing in the tables of a form, and buttons on many selected records. | – | Odoo lists of these documents are not editable (no editable attribute on the tree view), except stock counts |

## Sales

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D1-01 | Yes, built 24 Dec 04:26 | Order Lines | A product line needs a product | Interaction rule. When (Display Type is ['Product'] AND Down payment is not ['1']): required Product. | 1 of 303 lines: a line of the test quotation S00436 (24 December). | `6afaa3c41a2680294a2ad934` | addons/sale/models/sale_order_line.py:21-24 "Missing required fields on accountable sale order line."; the form asks for both on every line that is not a section, a note or a down  |
| D1-02 | Yes, built 23 Dec 23:45 | Orders | A locked or cancelled order is closed for editing | Interaction rule, changes «A locked or cancelled order is closed for editing». When (Locked is ['1']) OR (Status is ['Cancelled']): readonly Invoice Address, Delivery Address, Delivery Date, Order Lines. | 0 refused. 13 of 84 orders meet it and their 30 lines close in the order's form: 4 locked (S00001, S00004, S00006, S00013) and 9 cancelled (for example S00159, S00311, S00312, S00316, S00317). Counted over all live orders at 23:30. | – | addons/sale/views/sale_order_views.xml:502 (the order lines are read-only when the order is cancelled or locked) and addons/sale/models/sale_order_line.py:1436-1452 "It is forbidde |
| D1-03 | Yes, built 23 Dec 23:48 | Order Lines | The product, the type and the unit of a line are fixed once the order is confirmed | Interaction rule, changes «The unit is fixed once the order is confirmed». When (Order Status is ['Sales Order', 'Cancelled'] AND Line No. is not empty): readonly Unit, Product, Display Type. | 0 refused. 114 of 183 lines get the two extra fields closed: 99 on confirmed orders and 15 on cancelled ones, 57 orders (for example S00479 to S00483). Counted at 23:30. | – | addons/sale/models/sale_order_line.py:1415-1420 "You cannot modify the product of this order line." (when: :1264-1276, plus sale_stock/models/sale_order_line.py:268-273 and sale_pr |
| D1-04 | Yes, built 24 Dec 04:24 | Order Lines | The price and the taxes are fixed once the line is invoiced | Interaction rule. When (Quantity Invoiced > ['0']): readonly Unit Price, Taxes. | 50 of 222 lines are invoiced. Two fields of them turn grey; no record is refused. | – | addons/sale/views/sale_order_views.xml:718 (Unit Price) and :560, :724 (Taxes), read-only when something of the line is invoiced |
| D1-07 | Yes, built 24 Dec 04:26 | Orders | A discount in percent is at most 100 | Validation rule. When (Discount Type is ['Global Discount (%)'] AND Discount Value > ['100']): error on Discount Value: "Invalid discount amount. A percentage cannot be more than 100.". Server check on. | 0 of 108 orders. | – | addons/sale/wizard/sale_order_discount.py:32-39 "Invalid discount amount" |
| D1-08 | Yes, built 24 Dec 04:25 | Orders | The warehouse is fixed once the order is confirmed | Interaction rule. When (Status is ['Sales Order', 'Cancelled'] AND Warehouse is not empty): readonly Warehouse. | Nothing is refused. 19 confirmed orders have no warehouse (S00001 to S00016, S00069, S00119, S00120); the field stays open on them. | – | addons/sale_stock/views/sale_order_views.xml:26 (the warehouse is read-only on a sales order) |

## Contacts and company

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D2-01 | Yes, built 24 Dec 05:09 | Companies | A company needs its own contact | Field Partner of Companies: required. | 0 of 1 company. Nothing to correct. | – | odoo/addons/base/models/res_company.py:57 (partner_id is required) |
| D2-04 | Yes, built 23 Dec 23:49 | Companies | The down payment account is an income or a current liability account | Field Down Payment Account of Companies, picker filter: Active is ticked and Type is Income or Other Income or Current Liabilities. | 1 of 1 company holds an account the filter would not offer: NOCOLY SDN. BHD., 440400 Customers Deposits, Payable. It is not refused: a filter does not touch a saved value. No invoice line and no journal item stands on 440400 (read 23:21). Company and account r | – | addons/sale/models/res_company.py:50-55 (only income, other income and current liabilities can be picked); addons/account/models/account_move_line.py:1534-1535 («Account … is of pa |

## Invoicing

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D2-02 | Yes, built 23 Dec 23:41 | Bank Reconciliation Lines | An applied line is closed for editing | Interaction rule. When (Status is ['Applied']): readonly Transaction, Kind, Document, Payment, Account, Amount. | 0 refused and 0 damaged. 11 of 17 lines are Applied and get the six fields closed; all 11 still have their transaction and their document, payment or account. 23:31. The 138 lines of the old note are gone. | – | addons/account/models/account_move_line.py:1567-1573 («You cannot do this modification on a reconciled journal entry. You can just change some non legal fields or you must unreconc |
| D2-03 | Yes, built 23 Dec 23:42 | Invoice Lines | A line of a posted or cancelled document is closed for editing | Interaction rule. When (Status is ['Posted', 'Cancelled']): readonly Invoice, Display Type, Product, Label, Account, Quantity, Unit, Unit Price, Discount (%), Taxes. | 0 refused. 228 of 260 lines close (211 on posted, 17 on cancelled documents); the 32 lines of drafts stay open. The Status shown on the line agrees with its document on all 260. 23:31. | – | addons/account/models/account_move.py:3998-4009 («You cannot modify the following readonly fields on the posted move …», the lines among them); addons/account/models/account_move_l |
| D2-05 | Yes, built 24 Dec 04:34 | Journals | The default account of a journal is not a receivable or payable account | Field Default Account of Journals, picker filter: Active is ticked and Type is not Receivable or Payable or Off-Balance Sheet. | 0 of 25 journals. Nothing to correct. | – | addons/account/models/account_journal.py:607-611 («The type of the journal's default credit/debit account shouldn't be 'receivable' or 'payable'.») and its picker, :81-93 |
| D2-06 | Yes, built 23 Dec 23:39 | Journal Items | A journal item has a debit or a credit, not both | Validation rule. When (Debit > ['0'] AND Credit > ['0']): error on Debit, Credit: "Wrong credit or debit value in accounting entry!". Server check on. | 0 of 726 journal items, and none has a debit or a credit below 0. Server filter, 23:30. | – | addons/account/models/account_move_line.py:484-487 (check in the database: credit * debit = 0) |
| D2-07 | Yes, built 23 Dec 23:44 | Reconciliation Models | An amount above zero | Validation rule, changes «An amount above zero». When (Amount <= ['0']) OR (Amount is empty): error on Amount: "Give an amount above zero.". Server check on. | 0 of 4 models; all are Percentage with 100. 23:31. | – | addons/account/models/account_reconcile_model.py:78-86 (an empty or zero amount is refused, for a fixed amount and for a percentage) |
| D2-08 | Yes, built 24 Dec 04:29 | Bank Reconciliation Lines | Only an account in use can take a write-off | Field Account of Bank Reconciliation Lines, picker filter: Active is ticked. | 0 of 138 lines. Nothing to correct. | – | addons/account/models/account_move_line.py:1845-1847 («You cannot use an archived account.») |

## Expenses

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D3-01 | Yes, built 24 Dec 05:14 | Expenses | An expense names its employee and its category | Field Employee and Category of Expenses: required. | 0 of 26 expenses (24 December). | – | addons/hr_expense/models/hr_expense.py:66-75 (employee required, starts as your own employee) and hr_expense/views/hr_expense_views.xml:23 and :192 (category required in the form) |

## Analytic accounting and timesheets

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D3-02 | Not needed: the workflow does it | Analytic Lines | Hours are somebody's | Validation rule, changes «Hours are somebody's». When (Project is not empty AND Employee is empty): error on Employee: "Timesheets must be created with an active employee. Choose whose hours these are.". Form check only. | 8 of 49 lines, all TEST lines, none billed: «TEST SV - 2 hours», «3 hours», «6 hours» and five «TEST Timesheet 31 …». They are refused only when somebody changes them in the form; then an employee must be chosen. | – | addons/hr_timesheet/models/hr_timesheet.py:299 (raised when a line with a project gets no active employee) |
| D3-03 | Not needed: the workflow does it | Analytic Lines | Employee starts as the employee of the timesheet user | Field Employee of Analytic Lines: default value by a look-up in Employees (Active ticked, Related User is this line's Timesheet User), first record. | Changes no existing record. Only 4 of the 22 active employees have a Related User; for all others the field stays empty until HR links them. One user is linked to three active employees: the look-up takes the first one. | – | addons/hr_timesheet/models/hr_timesheet.py:278-325 (Odoo takes the active employee of the user) |
| D3-04 | Covered by «Hours are booked on a project» | Analytic Lines | Hours are not recorded on a private task | Validation rule. When (Task is not empty AND Project is empty): error on Project: "Timesheets cannot be created on a private task. Choose a task that belongs to a project.". Form check only. | 0 of 49 lines. | – | addons/hr_timesheet/models/hr_timesheet.py:252 and :371 |

## Activities

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D3-05 | Yes, built 24 Dec 04:22 | Activity Plan Steps | Show assignee for Default User | Interaction rule, changes «Show assignee for Default User». When (Assignment is ['Default User']): show Assigned To; required Assigned To. | 0 of 10 steps. The only step for a Default User names one. | – | addons/mail/models/mail_activity_plan_template.py:77 (When selecting "Default user" assignment, you must specify a responsible.) |

## Project

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D3-06 | Yes, built 24 Dec 04:20 | Projects | A project starts before it ends | Validation rule. When (Start Date is not empty AND Expiration Date is not empty AND Expiration Date date before (<) field ['Start Date']) OR (New start date is not empty AND New expiration date is not empty AND New expiration date date before (<) field ['New start date']): error on Start Date, Expiration Date, New start date, New expiration date: "The project's start date must be before its end date.". Form check only. | 0 of 12 projects (2 have both dates). | – | addons/project/models/project_project.py:183-186 (check date >= date_start) |
| D3-08 | Yes, built 24 Dec 04:22 | Tasks | A task with hours keeps its project | Validation rule. When (Project is empty AND Time Spent > ['0']): error on Project: "This task cannot be private because there are some timesheets linked to it.". Form check only. | 0 of 58 tasks. The tasks without a project have no hours. | – | addons/hr_timesheet/models/project_task.py:60-64 |

## Purchase

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D4-01 | Yes, built 24 Dec 04:23 | Purchase Orders | Order lines stay with their order | Interaction rule. When (Status is not ['Cancelled']): editable Order Lines (only ). | No order needs repair. The rule acts on 48 of 69 orders (all that are not cancelled); the lines of cancelled orders are read-only already. | – | purchase/models/purchase_order_line.py:58 (a line cannot exist without its order) and :343-348 (Cannot delete a purchase order line which is in state “Purchase Order”.) |
| D4-02 | Yes, built 24 Dec 04:23 | Purchase Order Lines | A saved line keeps its type and its order | Interaction rule. When (To Bill is not empty AND Order Reference is not empty): readonly Display Type, Order Reference. | No line needs repair. 91 of 94 lines get the two read-only fields; the 3 loose lines without an order stay open. | – | purchase/models/purchase_order_line.py:322-323 (You cannot change the type of a purchase order line. Instead you should delete the current line and create a new line of the proper  |
| D4-03 | Yes, built 23 Dec 23:30 | Purchase Order Lines | A product line needs a product | Interaction rule. When (Display Type is ['Product']): required Product. | 3 of 65 lines: 8583b432, 96a43849 and 726e6df4, all «[TPM-G] TEST PM Gear», loose lines of deleted orders. They cannot be saved today either, because Order Reference is required and empty. No line of an existing order breaks it; the line of P00090 is gone. | – | purchase/models/purchase_order_line.py:105-107 (Missing required fields on accountable purchase order line.) and purchase/views/purchase_views.xml:269-270 (the product is required  |
| D4-07 | Yes, built 24 Dec 04:23 | Purchase Order Lines | A section or a note carries no figures | Interaction rule. When (Display Type is ['Section', 'Subsection', 'Note']): hide Product, Quantity, Unit, Unit Price, Discount (%), Taxes, Received Qty, Billed Qty, To Bill, Subtotal, Tax, Total, Price to Compare (MYR). | 0 refused. 4 of 65 lines are a section or a note, all on cancelled orders: «TEST QA heading only» (P00137), «TEST QA heading» (P00136), and two notes on P00002, one with a Unit Price of 50.00 and quantity 0. No total is wrong. | – | purchase/models/purchase_order_line.py:109-111 (Forbidden values on non-accountable purchase order line) |
| D4-08 | Yes, built 24 Dec 04:24 | Purchase Orders | Dropship Address goes with a dropship | Interaction rule. When (Deliver To Path (Service) contains ['Customers']): show Dropship Address; required Dropship Address; readonly Deliver To. | 0 orders need repair: 4 dropships (P00023, P00024, P00043, P00044) have their address, and no normal order carries one. | – | purchase_stock/views/purchase_views.xml:74 (the address is hidden unless the goods go to a customer, and required when they do) |
| D4-10 | Yes, built 24 Dec 04:24 | Purchase Orders | Deliver To is fixed once the order is confirmed | Interaction rule. When (Status is ['Purchase Order', 'Cancelled'] AND Deliver To is not empty): readonly Deliver To. | 0 refused. 49 of 54 orders (28 Purchase Order, 21 Cancelled) get one more grey field. All 54 orders have a Deliver To, so nobody has to fill it in later. | – | addons/purchase_stock/views/purchase_views.xml: picking_type_id is read-only in the states purchase and cancel |

## Products

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D4-04 | Yes, built 23 Dec 23:31 | Product Categories | Perpetual valuation needs an expense account | Validation rule. When (Inventory Valuation is ['Perpetual (at invoicing)'] AND Expense Account is empty): error on Expense Account: "Perpetual valuation needs an Expense Account. Without one the cost of goods sold is not booked.". Server check on. | 1 of 17 categories: TEST IL Fifo Booked has no Expense Account. It cannot be saved in the form until one is chosen. | – | none: Odoo has no such rule. It falls back to the accounts of the company (stock_account/models/product.py:136-140, account/models/product.py:76-80). The three workflows here do no |
| D4-05 | Yes, built 23 Dec 23:29 | Products | The unit stays while the product is in stock | Interaction rule. When (On Hand is not ['0'] AND Unit is not empty): readonly Unit. | 0 refused. 71 of 148 products have stock and get a read-only Unit (server filter On Hand is not 0: 71; every record read one by one: 71; none negative, none empty). All 71 have a unit. The normal list read returns On Hand empty and would give 144, which is wro | – | account/models/product.py:134-152 (If you want to change its Unit of Measure, please archive this product and create a new one.) and stock/models/product.py:805-828 (refused once o |

## Inventory

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D4-06 | Yes, built 24 Dec 04:22 | Reordering Rules | A custom snooze needs a date | Interaction rule. When (Snooze for is ['Custom']): required Snoozed Until. | 0 of 24 rules. The only one with Custom (REO/00001) has a date. | – | none: Odoo has no such rule. Its snooze window does not ask for the date (stock/wizard/stock_orderpoint_snooze.py:19 and stock_orderpoint_snooze_views.xml:11); without one it just  |
| D4-09 | Yes: «Inventory: Closest Location needs a storage category» | Putaway Rules | Closest Location needs a storage category | Interaction rule. When (Sublocation Strategy is ['Closest Location']): required Having Category. | 0 of 20 rules. Nothing to correct. | – | stock/views/product_strategy_views.xml:37-40 (the category is required when the strategy is Closest Location) |
| D5-01 | Yes: «Inventory: a lot with stock keeps its product» | Lots & Serial Numbers | A lot or serial number with stock keeps its product | Interaction rule. When (Stock Balances is not empty): readonly Product. | None is wrong: 0 of 699 stock lines and 0 of 619 detailed lines with a lot name another product than their lot. The Product becomes read-only on the 244 of 262 lots that have stock lines; the other 18 stay open. (broken() prints 262, because it takes the 0 of  | – | addons/stock/models/stock_lot.py:192-199, write(): «You are not allowed to change the product linked to a serial or lot number if some stock moves have already been created with th |
| D5-02 | Yes: «Inventory: a location with stock keeps its type» | Locations | A location with stock keeps its type | Interaction rule. When (Stock Balances is not empty): readonly Location Type. | None is wrong. The type becomes read-only on 22 of 42 locations (two were made today). 17 of them hold goods; 5 have only lines without goods: KUA/Input, KUA/Quality Control, KUA/Packing Zone and KUA/Output, all archived, and WH/Stock/Shelf 2. (broken() prints | – | addons/stock/models/stock_location.py:229-239, write(): «Internal locations having stock can't be converted» |
| D5-03 | Yes, as a rule: «Inventory: rules that move goods need a source location» | Stock Rules | A rule that moves goods needs its source location | Field Source Location of Stock Rules: required. | None: all 17 rules that move goods (6 Pull From, 11 Push To) have a source. 8 rules without one are Buy (4) or Manufacture (4), where the field is hidden and not asked for. | – | addons/stock/views/stock_rule_views.xml:56 (required for pull, push and pull_push) and addons/stock/models/stock_rule.py:297-299: «No source location defined on stock rule: %s!» |
| D5-04 | Yes: «Inventory: automatic batches need a Group by» | Operation Types | Automatic batches need at least one way to group | Validation rule. When (Automatic Batches is ['1'] AND Batch by Contact is not ['1'] AND Batch by Destination Country is not ['1'] AND Batch by Source Location is not ['1'] AND Batch by Destination Location is not ['1'] AND Wave by Product is not ['1'] AND Wave by Product Category is not ['1'] AND Wave by Location is not ['1']): error on Automatic Batches: "If the Automatic Batches feature is enabled, at least one 'Group by' option must be selected.". Server check on. | None: 0 of 55 operation types have Automatic Batches ticked. | – | addons/stock_picking_batch/models/stock_picking.py:79-86, _validate_auto_batch_group_by |
| D5-05 | Yes: «Inventory: margin not below -100%» | Delivery Methods | The margin on a delivery price cannot be below -100% | Validation rule. When (Margin on Rate < ['-100']): error on Margin on Rate: "Margin cannot be lower than -100%". Server check on. | None: the 3 delivery methods have 10 or nothing. | – | addons/delivery/models/delivery_carrier.py:112-114, _margin_not_under_100_percent |
| D5-06 | Yes, built 24 Dec 04:33 | Transfer | An operation stays on its transfer | Table Operations of Transfer: {"allowcancel": "0"} | None: all 62 open operations have a transfer that exists. A wrong row on a saved draft transfer is then removed by opening the operation and deleting it, which the role Inventory User may not do, or by setting its Demand to 0. No operation is in Draft today. | – | none: Odoo has no such rule. There, removing a row deletes the operation and frees its stock (addons/stock/models/stock_move.py:2360-2380); here it only cuts the link |
| D5-07 | Yes, built 24 Dec 04:28 | Stock Moves | Inventory: a confirmed operation stays on its transfer | Interaction rule. When (Status is ['Waiting Another Operation', 'Waiting', 'Partially Available', 'Ready'] AND Transfer is not empty): readonly Transfer. | 0 refused. Transfer would become read-only on 57 of 58 open operations (the 58th is Draft); none has an empty or missing transfer. Counted 23:28. | – | none: Odoo has no such rule |
| D5-08 | Yes: Import is off on all three | 3 worksheets | Stock moves, their detailed lines and the package history are not imported | Feature switches Import off on: Stock Moves, Stock Move Lines, Package History. | Cannot be counted: a record does not say that it was imported. Nothing changes on existing records. | – | addons/stock/views/stock_move_line_views.xml:7 and addons/stock/views/stock_move_views.xml:32 (both lists: create="0"), with addons/base_import/static/src/import_records/import_rec |

## Manufacturing

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D6-01 | Yes, built 24 Dec 04:15 | Manufacturing Orders | The quantity to produce is above zero | Validation rule. When (Quantity To Produce <= ['0']): error on Quantity To Produce: "The quantity to produce must be positive!". Form check only. | None: 0 of 43 orders. | – | addons/mrp/models/mrp_production.py:310-313 (check product_qty > 0), message taken over |
| D6-02 | Yes, built 24 Dec 04:16 | Bills of Materials | The quantity of a bill of materials is above zero | Validation rule. When (Quantity <= ['0']): error on Quantity: "The quantity to produce must be positive!". Form check only. | None: 0 of 12 bills. | – | addons/mrp/models/mrp_bom.py:99-102 (check product_qty > 0), message taken over |
| D6-03 | Yes, built 24 Dec 04:16 | Manufacturing Components | The quantity to consume is not negative | Validation rule. When (To Consume < ['0']): error on To Consume: "Please enter a positive quantity.". Form check only. | None: 0 of 68 components. | – | addons/mrp/models/stock_move.py:231-235 (a component of an order may not have a negative quantity used), message taken over. A negative planned quantity Odoo turns into a return (a |
| D6-04 | Yes, built 24 Dec 04:16 | BoM Lines | The quantity of a component is not negative | Validation rule. When (Quantity < ['0']): error on Quantity: "All product quantities must be greater or equal to 0.". Server check on. | None: 0 of 25 bill lines. | – | addons/mrp/models/mrp_bom.py:734-737 (check product_qty >= 0), first sentence of its message taken over |
| D6-05 | Yes, built 24 Dec 04:34 | Manufacturing Orders | An order takes a bill of materials of its own product | Field Bill of Material of Manufacturing Orders, picker filter: BoM Type is Manufacture this product and Active is ticked and Product is record Product Template of the form. | WH/MO/00003, cancelled. Nothing happens to it: the filter only limits the next choice. 14 of 43 orders have no Product Template, but none of them is a draft, so their bill is read-only anyway. | – | addons/mrp/models/mrp_production.py:160-174 (the field offers only bills of the product, type normal) |
| D6-07 | Yes, built 24 Dec 04:17 | Work Centers | The time efficiency of a work center is above zero | Validation rule. When (Time Efficiency <= ['0']): error on Time Efficiency: "Time efficiency must be strictly positive.". Form check only. | None: 0 of 5 work centers. | – | addons/resource/models/resource_resource.py:56-59 (check time_efficiency > 0); the work center uses that field: addons/mrp/models/mrp_workcenter.py:30 |
| D6-08 | Yes, built 24 Dec 04:17 | Work Orders | A finished work order keeps its order and its work center | Interaction rule. When (Status is ['Finished', 'Cancelled']): readonly Manufacturing Order, Work Center. | None is wrong. The two fields become read-only on 22 of 26 work orders; all 22 have both filled. | – | addons/mrp/models/mrp_workorder.py:501-508 («You cannot link this work order to another manufacturing order.», «You cannot change the workcenter of a work order that is done.») |
| D6-09 | Yes, built 24 Dec 04:39 | 2 worksheets | Components and repair services are added new, not copied | Feature switches Copy, Batch copy, Recreate off on: Manufacturing Components, Repair Services. | None: no two of the 68 components name the same stock move, and Repair Services has no record. | – | none: no line in the Odoo source. The five sister worksheets of this app have it switched off already. |

## Repair

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D6-06 | Yes, built 24 Dec 04:17 | Repair Parts | The quantity of a part is not negative | Validation rule. When (Demand < ['0']): error on Demand: "You can not enter negative quantities.". Form check only. | None: 0 of 12 parts. | – | addons/repair/models/repair.py:571-574 (a repair with a part below 0 cannot be confirmed), message taken over |

## Time Off

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D7-01 | Yes, built 24 Dec 04:18 | Time Off | Time off does not end before it starts | Validation rule. When (Request Start Date is not empty AND Request End Date is not empty AND Request End Date date before (<) field ['Request Start Date']): error on Request End Date: "The request start date must be before or equal to the request end date.". Form check only. | None of 21. A one-day request passes. | – | addons/hr_holidays/models/hr_leave.py:239 (_date_check3: request_date_from <= request_date_to) |
| D7-02 | Yes, built 24 Dec 04:19 | Multiple Requests | What several employees are given is more than zero | Validation rule. When (What to give is ['Allocation'] AND Allocation Type is ['Regular Allocation'] AND Taken in is not ['Hours'] AND Number of Days <= ['0']) OR (What to give is ['Allocation'] AND Allocation Type is ['Regular Allocation'] AND Taken in is ['Hours'] AND Number of Hours <= ['0']): error on Number of Days, Number of Hours: "The duration must be greater than 0.". Form check only. | There is no multiple request at the moment. | – | addons/hr_holidays/models/hr_leave_allocation.py:132 (_duration_check; it also holds for allocations made for several employees at once) |
| D7-03 | Yes, built 24 Dec 04:20 | Allocations | An allocation gives more than zero | Validation rule. When (Allocation Type is ['Regular Allocation'] AND Taken in is not ['Hours'] AND Number of Days is empty) OR (Allocation Type is ['Regular Allocation'] AND Taken in is not ['Hours'] AND Number of Days <= ['0']) OR (Allocation Type is ['Regular Allocation'] AND Taken in is ['Hours'] AND Number of Hours <= ['0']): error on Number of Days, Number of Hours: "The duration must be greater than 0.". Form check only. | None of 9. One test allocation of 15 December has no Allocation Type and is not judged. | – | addons/hr_holidays/models/hr_leave_allocation.py:132 (_duration_check, regular allocations only) |
| D7-04 | Yes, built 24 Dec 04:19 | Allocations | An allocation does not end before it starts | Validation rule. When (Start Date is not empty AND End Date is not empty AND End Date date before (<) field ['Start Date']): error on End Date: "The Start Date of the Validity Period must be anterior to the End Date.". Form check only. | None of 9. | – | addons/hr_holidays/models/hr_leave_allocation.py:138 (_check_date_from_date_to) |
| D7-05 | Yes, built 24 Dec 04:18 | Mandatory Days | A mandatory day does not end before it starts | Validation rule. When (Start Date is not empty AND End Date is not empty AND End Date date before (<) field ['Start Date']): error on End Date: "The start date must be anterior than the end date.". Server check on. | None of 3. A single day passes. | – | addons/hr_holidays/models/hr_leave_mandatory_day.py:23 (_date_from_after_day_to) |
| D7-07 | Yes, built 24 Dec 04:19 | Accrual Milestones | The numbers of a milestone are more than zero | Validation rule. When (Rate <= ['0']) OR (This milestone will be reached is ['After'] AND Start after <= ['0']) OR (After a year, unused time off will be is ['Carried over'] AND How much time can be carried over is ['Up to'] AND Maximum Carried Over <= ['0']) OR (After a year, unused time off will be is ['Carried over'] AND Define a carry over validity? is ['1'] AND Carried Over Time Valid for <= ['0']) OR (Define a yearly cap? is ['1'] AND Maximum Leave per Year <= ['0']) OR (Define a balance cap? is ['1'] AND Maximum Leave <= ['0']): error on Rate, Start after, Maximum Carried Over, Carried Over Time Valid for, Maximum Leave per Year, Maximum Leave: "The rate, the start and the limits of a milestone must be greater than 0.". Form check only. | None of 2. | – | addons/hr_holidays/models/hr_leave_accrual_plan_level.py:148, 152, 156, 160, 164 and 181 (six checks, one for each of these numbers) |
| D7-09 | Yes, built 24 Dec 04:20 | Time Off | Time off on one day ends after it starts | Validation rule. When (Taken in is ['Hours'] AND Request Start Date is not empty AND Request End Date date on or before (<=) field ['Request Start Date'] AND Hour from is not empty AND Hour to is not empty AND Hour to date on or before (<=) field ['Hour from']) OR (Taken in is ['Half-Day'] AND Request Start Date is not empty AND Request End Date date on or before (<=) field ['Request Start Date'] AND Date Period Start is ['Afternoon'] AND Date Period End is ['Morning']): error on Hour to, Date Period End: "The time off must end after it starts.". Form check only. | None of 21; no request has hours yet. | – | addons/hr_holidays/models/hr_leave.py:235 (_date_check2: date_from <= date_to, both with their hours) |

## Employees

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D7-06 | Yes, built 24 Dec 04:19 | Employee Versions | A contract that ends has a start, and the start comes first | Validation rule. When (Contract End Date is not empty AND Contract Start Date is empty) OR (Contract Start Date is not empty AND Contract End Date is not empty AND Contract End Date date before (<) field ['Contract Start Date']): error on Contract Start Date, Contract End Date: "The contract must have a start date, and it must be earlier than the contract end date.". Form check only. | None of 46. | – | addons/hr/models/hr_version.py:197 (_check_contract_start_date_defined) and hr_version.py:240 (_check_dates) |
| D7-08 | Yes, built 24 Dec 05:18 | Employees | One user belongs to one employee | Field Related User of Employees: no duplicates. | 0 of 37 employees since the Related User of TEST HR 32 - Alice was emptied; TEST Expense 37 - Mona keeps it. | – | addons/hr/models/hr_employee.py:250 (unique user and company: "A user cannot be linked to multiple employees in the same company.") |

## Point of Sale

| Id | Live | Worksheet | Rule | How it is set | Live records that break it | Prevents | Odoo |
|---|---|---|---|---|---|---|---|
| D8-01 | Yes, built 24 Dec 04:28 | POS Configs | An active shop has a closing journal and a default customer | Interaction rule. When (Active is ['1']): required Closing Journal, Default Customer. | None of 4 shops. | – | addons/point_of_sale/models/pos_order.py:165-167 «No invoice journal configured for this POS session.»; addons/point_of_sale/views/res_config_settings_views.xml:242 (the orders jou |
| D8-02 | Yes, built 23 Dec 23:51 | POS Payment Methods | A cash or bank payment method has a journal | Interaction rule. When (Payment Type is ['Cash', 'Bank']): required Journal. | 1 of 10 methods: TEST QA Cash Drawer (f06a4236, Bank, active, used by no shop). It is asked for a journal only when somebody edits it. The three Customer Account methods and those with a journal pass. Counted 23:45. | – | addons/point_of_sale/models/pos_payment_method.py:115-121: the type comes from the journal, and a method without a journal is a customer account. So a cash or bank method without a |
| D8-03 | Yes, built 24 Dec 04:31 | POS Configs | The closing journal of a shop is an active sales journal | Field Closing Journal of POS Configs, picker filter: Type is Sales and Active is ticked. | None of 4 shops. A journal that is archived later stays in the field. | – | addons/point_of_sale/models/pos_config.py:84-97 (the shop's journals: only type sale, or general for the orders journal). |
| D8-04 | Yes, built 24 Dec 04:31 | POS Payment Methods | A payment method takes an active cash or bank journal | Field Journal of POS Payment Methods, picker filter: Type is Cash or Bank and Active is ticked. | None of 7 methods. | – | addons/point_of_sale/models/pos_payment_method.py:38 (the picker) and :127 «Only journals of type 'Cash' or 'Bank' could be used with payment methods.» |
| D8-05 | Yes, built 24 Dec 04:39 | 3 worksheets | Sessions, cash moves and payments are made only with their buttons | Feature switches Create button, Import, Copy, Batch copy, Recreate off on: Sessions, Cash Moves, POS Payments. | No record changes: 21 sessions, 5 cash moves, 67 payments. No shop has two open sessions, and no payment or cash move was made after its session closed. | – | addons/point_of_sale/models/pos_session.py:312-319 «Another session is already opened for this point of sale.»; addons/point_of_sale/views/pos_session_view.xml:7, 85, 103 (create=" |
| D8-06 | Yes, built 24 Dec 04:28 | Sessions | An opened session keeps its shop, opening cash, orders and payments | Interaction rule. When (Status is ['In Progress', 'Closing Control', 'Closed & Posted']): readonly POS Configuration, Opening Cash Counted, POS Orders, POS Payments. | All 21 sessions get the four fields read-only; no value changes. | – | addons/point_of_sale/views/pos_session_view.xml:7 (create="0" edit="0": a session cannot be edited in the back office). |
| D8-07 | Yes, built 24 Dec 04:29 | POS Configs | A shop's sessions change only through the session buttons | Interaction rule. When (Point of Sale Name is not empty): readonly Current Session, Sessions. | None of 4 shops. | – | addons/point_of_sale/models/pos_config.py:132 and :351-361: the current session is worked out from the open sessions, nobody types it. |
| D8-09 | Yes, built 24 Dec 04:31 | POS Orders | A new order goes to a session in progress | Field Session of POS Orders, picker filter: Status is In Progress. | 0 refused: a filter does not judge stored values. The mistake exists once: 1 of 83 orders, POS/2026/12/00313, was made at 20:43 on session POS/2026/00047, closed at 07:39 that day. HAP-CLI made it and it was cancelled 9 seconds later (test of the new Cancel Or | – | addons/point_of_sale/models/pos_order.py:328 (the session of an order: only opened ones are offered); addons/point_of_sale/views/pos_order_view.xml:7, 219, 290 (create="0"). |

## Found by the reviewers, not designed yet

- Stock Moves: Inventory Administrator, Manufacturing User and Manufacturing Administrator may delete a done operation. A switch has no condition on the status, and a wrong operation of a draft must stay removable.
- Expenses: an employee may delete an own expense whatever its status, also a posted or paid one; Odoo refuses that (hr_expense.py:816).
- Bank Transactions › Bank Reconciliation Lines: the table still lets a person unlink an applied line or pick a line of another transaction; the same fix as D4-01.
- Product Categories and Companies › Stock Valuation Account: the picker offers all 274 accounts, 65 of them archived.
- POS Payments › Session: the picker offers every session, and that session decides which drawer the cash counts in; make it read-only.
- Locations › Parent Location: a location can be put inside itself (this replaces D5-09); let «Inventory - Location full path» refuse it.
- «Repair - Create Invoice» leaves out parts and services with a quantity of 0 or less without saying so.
- «A won stage wins the opportunity; leaving it reopens it» needs the start condition Stage is not empty; «Submit» on Expenses needs a path for a total of 0.
- Leftovers of deletions: 36 stock lines without a location (33 with a quantity), 21 without a product, 145 operations and 150 detailed lines without a product, 21 of 46 employee versions without an employee.

## Not kept

| Id | Worksheet | Verdict | Why |
|---|---|---|---|
| D1-05 | Order Lines | merge | DEL-04. It switches off the same two switches (quick edit and batch edit) on the same worksheet, with 25 others. Order Lines is safe in that list: its table on the order is a subtable, and HAP's source does not look at these switches there. If DEL-04 is not built, or is cut down, keep Order Lines in it. 'Prevents' was not true: none of the four named workflows failed on 22-23 December. |
| D1-06 | Leads | drop | The reason does not hold. Stage is a required field, and HAP keeps a required field filled outside the form too: a list cell refuses to be emptied («cannot be empty»), and batch edit switches its «clear» choice off for a required field (read in HAP's source: CellControls/RelateRecord.jsx, BatchEditRecord/controller.js). The only way left that I found is dragging a card to the board column without a stage. The one opp |
| D3-07 | Expenses | drop | It gives false safety. It only catches an approver who types a price of 0 on a sent expense, which nobody has done. The ways that matter are the buttons Submit, Approve and Post Journal Entries: a form rule does not see them, and with a server check Submit could stop with an error. I read the live Submit (published 23 December, 17:48): its paths are Not a draft, No category, No employee and Yes, none for a total of 0 |
| D5-09 | Locations | drop | It cannot work as designed. The proposal says the existing rules only show or hide the path, but two of them («Full Location Path» and «Full Location Path Parent») SET it. The change log proves it: on 29 October a person renamed a location in the form and the new path was saved in the same step. So as soon as another parent is picked, the form writes the path as the parent's path + / + the name. For WH/Stock under WH |
| D6-10 | Repair Services | drop | No fault and no Odoo source supports it: the table has no record yet, and repairs have no services in Odoo 19.0. A service with a minus works as a deduction on the quotation. Only Create Invoice, on a repair without a quotation, leaves out what is not above 0 without a word (I read its code). That is better said in the notice of that workflow than forbidden here; see the notes. |
| D8-08 | Cash Moves | merge | D8-05. A person reaches this picker only by making a cash move by hand on the sheet, and that is switched off there. The button Cash In / Out shows only in progress and fills in the session itself. One switch does more than the filter: it also stops an import, and it needs no change to the form. None of the workflows it named failed on 22-23 December because of this, so «prevents» is empty now. |
| D8-10 | POS Payments | merge | D8-05. As proposed it would also set a trap: it offers Paid orders, but as soon as one is picked, «A payment of a paid order keeps its order and amount» makes the order and the amount read-only, so the amount can no longer be typed. With hand-made payments switched off in D8-05, a payment starts only from its order, where Register Payment shows on New orders and the list is read-only once the order is posted, cancell |
