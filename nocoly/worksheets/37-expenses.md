# 37 · Expenses — requirements, build and tests

| | |
|---|---|
| Odoo models | `hr.expense` (Expenses) · `expense_manager_id` on `hr.employee` · `can_be_expensed` on `product.template` |
| Odoo menus | Expenses › **My Expenses**, **Expenses to Approve / Post / Reimburse** · Configuration › **Expense Categories** |
| Reference | **[19.0]** the source only: `addons/hr_expense/models/hr_expense.py`, `account_move.py`, `hr_employee.py`, `product_template.py`; `addons/account/models/account_move.py` (`_get_invoice_in_payment_state`). No tenant extract for expenses. **[tenant]** only for the *In Payment* label the enterprise tenant showed |
| Not in 19.0 | **`hr.expense.sheet`** (the expense report the plan listed as the second worksheet) is gone in 19.0: there is no `hr_expense_sheet.py`, and an expense is submitted, approved and posted on its own. Built as 19.0 has it |
| Status | **Built and tested through the API on 15 Dec 2026** — 31 tests: 29 pass, 2 failed and were fixed (§5). **Not UI-verified** |
| Live | App **EMS**, new section **Expenses** `6b20b4961d1b1d1d415e5636`, at the foot of the menu |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026 |

---

## 1 · What Odoo does [19.0]

| Odoo | Where (`hr_expense/models/`) | What it does |
|---|---|---|
| Fields | `hr_expense.py:40-300` | Description (`name`), Category (`product_id`, products that can be expensed), Employee, Expense Date (today), Quantity, Unit Price, Total, Currency, Included taxes (`tax_ids`) and Tax, Paid By (`payment_mode`: *Employee (to reimburse)* / *Company*), Payment Method (company-paid), Vendor, Account, Analytic Distribution, Manager, Approval Date, Receipts, Internal Notes, Journal Entry, Amount Due |
| States | `hr_expense.py:128-149, 458-490` | Draft · Submitted · Approved · Posted · In Payment · Paid · Refused. With an entry: company-paid → **Paid**; entry draft or not paid → **Posted**; partly paid → `_get_invoice_in_payment_state()` (community *Paid*, the accountant module *In Payment*); paid → **Paid** |
| Category fills the expense | `:392` name, `:580` taxes = the category's purchase taxes, `:642` unit price = the category's cost (draft only), `:689` account = the category's expense account | |
| Submit | `:1141-1162` | needs a category and Draft; Manager = `_get_default_responsible_for_approval()` (`:1528`: the employee's expense approver, else the department manager, else the employee's manager's user); **no approver, or the employee approves their own → approved at once** (`_can_be_autovalidated`) |
| Approve | `:1164, 1393-1450, 1468-1480` | *"%(expense_name)s: It is your own expense"* refuses; Approved, Manager = who approved, Approval Date = now |
| Refuse | `:1174, 1488-1500` | from Submitted / Approved, with a reason (a wizard); *"You cannot cancel an expense linked to a posted journal entry"* |
| Reset | `:1222-1233, 1455-1459, 1483-1485` | *"You cannot reset to draft an expense linked to a posted journal entry."*; clears approval, Approval Date and Journal Entry, keeps the Manager |
| Post | `:1181-1213, 1461-1466, 1628-1660, 1744-1830` | *"You can only generate an accounting entry for approved expense(s)."*, *"Please specify if the expenses were paid by the company, or the employee."*, *"No work contact found for the employee %(name)s, please configure one."*. **Employee-paid**: a wizard (journal = the company's expense journal or the first purchase journal, date today) makes a **purchase receipt** to the employee's work contact, ref = description, line label *"<employee>: <first line of the description>"*. **Company-paid**: a **payment** in the payment method's journal, its entry posted at once |
| Entry cancelled or reversed | `account_move.py:101-117` | the link to the expense is cleared, so the expense is **Approved** again and can be posted again |
| Expense approver | `hr_employee.py:22, 64-71` | follows the manager's user when empty or when it was the previous manager's user |
| Expenses on a product | `product_template.py:18-41` | *Expenses* (`can_be_expensed`) is off unless the product is goods or a service that can be purchased; ticking it ticks *Purchase* |

## 2 · Fields

`*` required. Every id is in `build/ids.json` under `Expenses: <label>`.

| Worksheet | Id | Fields |
|---|---|---|
| **Expenses** (`hr_expense`) | `6b20b4bb050e3b2a11d0f8e8` | *Description (title) · Category (→ Products) · Employee (→ Employees) · Expense Date · Paid By · Quantity · Unit Price · **Total** (formula, tax included) · Currency (text, MYR) · Included taxes (→ Taxes) · Tax · Untaxed Amount · Payment Method (→ Payment Methods) · Vendor (→ Contacts) · Account (→ Chart of Accounts) · Analytic Distribution (→ Analytic Accounts) · Manager (member) · Approval Date (read-only) · Attachments · Internal Notes · Status (read-only) · Refuse Reason · Journal Entry (→ Invoices, read-only) · Amount Due (from the entry) · Message (read-only: why a button did nothing) · hidden: Tax rate (roll-up), the employee's Expense Approver and Related User (lookups) |
| Employees (appended) | `6b202bb1a62994a5e39a4e6f` | **Expense Approver** `6b20b4f5e65be97d2483ac76` (member, alias `expense_manager_id`) — at row 9999 |
| Products (appended) | `6aa8ea0c4a22ad87b728cf0b` | **Expenses** `6b20b4fc6833155b66a66470` (checkbox, alias `can_be_expensed`) — at row 9999 |

Option keys — **Paid By**: Employee (to reimburse) `709153b4-1784-475e-9fe8-27f764c56549` · Company `41d02736-b513-4e5e-8be0-136812a5a6e4`.
**Status**: Draft `a006eb0e-5a44-47a1-baf9-4ecc5921299a` · Submitted `de212615-56e5-45ef-9319-bbab76e91461` · Approved
`004d3a83-abfb-4d89-978b-6ddefa0c2d3a` · Posted `0a68995f-5767-4525-89fa-88570319f18c` · In Payment
`d2c59567-27b3-4b03-844c-cdaa21a9b492` · Paid `9a24a20c-947f-4b24-9711-ba315a03144d` · Refused `88fbfdfb-017f-4911-8fe4-33e21ede9ed6`.

Expenses' controls are on their own new worksheet, so their places are set. The two appended controls wait at row 9999
for the owner (`CLOSE-OUT-PHASE-8-2026-12.md`).

**Proof that only the new controls changed** (every key of every control, snapshot before the build against 12:45 app
time): Employees 44 → 45 (+ Expense Approver), Products 38 → 39 (+ Expenses); Contacts, Journals, Product Variants, Invoices,
Invoice Lines, Chart of Accounts, Taxes, Payments, Payment Method Lines, Journal Items and Reconciliations kept every
control.
The only other differences are derived, not saved: `relationControls` (a relation's copy of its target's controls, which
gained the new control; also on Invoices' *Purchase Orders* and Invoice Lines' *Product Template*) and `defsource` of
three relations with a default record (Products' *Unit*, Contacts' *Account
Receivable* and *Account Payable*), which embed that record as it now stands — its update time and live totals.

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Employees: the expense approver follows the manager** | `6b20b5679f49f7a967061658` | Manager set or changed: Expense Approver = the manager's Related User, when empty or when it was the previous manager's user |
| **Products: an expense category can be purchased** | `6b20b58d406cffbe8ab13a9d` | Expenses ticked and Purchase not: ticks Purchase |
| **Products: only goods and services bought can be expensed** | `6b20b5959f49f7a967061f2d` | Purchase or Product Type changed on a product with Expenses: a Combo, or one that cannot be purchased, loses Expenses |
| **Expenses: a new expense starts as a draft** | `6b20bbc5406cffbe8ab18452` | on creation, where empty: Status Draft, Quantity 1, Paid By Employee, Currency MYR |
| **Expenses: the date defaults to today** | `6b20bbd3406cffbe8ab185a7` | on creation with no Expense Date: today |
| **Expenses: the category fills the expense** | `6b20bbea7550ca82e6268832` | Category set or changed while Draft (or no Status yet): Included taxes = its purchase taxes; Account = its expense account; Unit Price = its cost when it has one; Description = its name when empty |
| **Expenses: the expense follows its journal entry** | `6b20bc3c9f49f7a96706b53c` | an entry's Status or Payment Status changes (Purchase Receipt or Journal Entry): cancelled or reversed → link cleared, Approved; company-paid → Paid; draft → Posted; Partially Paid → In Payment; Paid → Paid; otherwise Posted. **Changed 18 Dec 2026 (§7):** an entry with no expense now ends the run quietly **Changed 20 Dec 2026 (§9):** cancelled or reversed also empties Message |
| **Expenses: the expense follows its payments** | `6b20c01ca7d279fdd1c72b68` + sub-process *Expenses Sub - One expense follows its journal entry* `6b20c035a7d279fdd1c7313b` | a payment with documents is made or its Status changes: waits **1 minute** (the matching runs first), then each expense of those documents takes the rule above |
| **Expenses: statuses follow their journal entries** | `6b20c127406cffbe8ab1e47e` | **every hour** from 13:00 15 Dec 2026: every Posted, In Payment or Paid expense with an entry takes the rule above (the same sub-process) |
| **Buttons** | Submit `6b20b5c1a62994a5e39a6c2b` → `6b20b5c17550ca82e625b928` · Approve `6b20b5c1a62994a5e39a6c2d` → `6b20b5c1a7d279fdd1c66e7e` · Post Journal Entries `6b20b5c1050e3b2a11d0f957` (asks first) → `6b20b5c17550ca82e625b92f` · Refuse `6b20b5c17b41a95eb722e170` (asks first) → `6b20b5c1a7d279fdd1c66e85` · Reset `6b20b5c16833155b66a664ac` → `6b20b5c1a7d279fdd1c66e8c` | each shows on its statuses only and writes Odoo's message into **Message** when it cannot act. **Submit** (Draft): Manager = the Expense Approver; no approver, or one's own approver → Approved at once. **Approve** (Submitted): not one's own. **Refuse** (Submitted, Approved): needs Refuse Reason. **Reset** (not Draft): not with a posted entry. **Post** (Approved): the guards of §1, then — employee-paid: a **Purchase Receipt** in the first active Purchases journal by sequence, dated today, to the employee's Work Contact, one line (the category's variant, quantity, unit price, taxes, account), confirmed through Invoicing's own *Confirm one document* (`6aed2a4a25c83a31540eb6aa`, called, not changed); company-paid: a **Journal Entry** in the payment method's journal, dated the expense date, expense and tax lines against the method's payment account, confirmed the same way; Status Posted or Paid |

## 4 · Views

| Worksheet | View | Id | Shows |
|---|---|---|---|
| Expenses | **All** · **To Approve** (Submitted) · **To Post** (Approved) · **To Reimburse** (Posted or In Payment, paid by the employee) · **By Status** (board) | `6b20b4bb050e3b2a11d0f8ec` · `6b20c48a050e3b2a11d0fc88` · `6b20c48ae65be97d2483afc2` · `6b20c48a6833155b66a667ee` · `6b20c48aa62994a5e39a7881` | date, employee, description, category, total, paid by, manager or approval date or entry and amount due, status; the five buttons in every view |
| Products | **Expense Categories** | `6b20b5166833155b66a66477` | products with Expenses ticked |

Read back: To Approve 0, To Post *TEST E4*, To Reimburse *TEST E3*, All 4 — as the records stood.

## 5 · Tests — 15 Dec 2026, through the API, up to 12:38 app time

TEST employees *TEST Expense 37 - Mona (manager)* (Related User = the tester's own member) and *… - Ivan* (manager Mona,
Work Contact *TEST Expense 37 - Ivan*); TEST categories *Travel* (Service, 660600, 8% S), *Mileage* (Service, 660600,
cost 0.60, no taxes), *Combo*. Buttons were run with `record run-action`, as the server runs them.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | Ivan's manager set to Mona | Ivan's Expense Approver = Mona's user | **Pass** |
| 2 | Travel ticked Expenses, Purchase not | Purchase ticked | **Pass** |
| 3 | Combo ticked Expenses | Purchase ticked, then Expenses unticked (record log: both workflows) | **Pass** |
| 4 | *Expense Categories* view | filter Expenses = ticked | **Pass** (read back) |
| 5 | E1 made with only Description, Employee, Category, Unit Price 108 | Draft, Quantity 1, Employee (to reimburse), MYR, Expense Date today | **Pass** |
| 6 | Category Travel | Account 660600, taxes 8% S; Total 108, Tax 8, Untaxed 100 | **Pass** |
| 7 | Mileage, Quantity 100 (E3) | Unit Price 0.60 from cost, Total 60, no taxes | **Pass** |
| 8 | Submit E1 | Submitted, Manager = the tester (Mona's user) | **Pass** |
| 9 | Category changed after Submit | taxes and price not refilled | **Pass** |
| 10 | Approve E1 | Approved, Approval Date set | **Pass** |
| 11 | Submit E4, Mona's own, no approver | Approved at once, Manager = who pressed | **Pass** |
| 12 | Approve E4 put back to Submitted (TEST data) | stays Submitted; Message *You cannot approve: TEST E4 Manager's own lunch: It is your own expense* | **Pass** |
| 13 | Refuse E3 with no reason | stays Submitted; Message asks for the reason | **Pass** |
| 14 | Refuse E3 with a reason | Refused, Message cleared | **Pass** |
| 15 | Reset E3 (Refused) | Draft, Refuse Reason cleared | **Pass** |
| 16 | Reset E4 (Approved, no entry) | Draft, Approval Date cleared, Manager kept | **Pass** |
| 17 | Reset E2 (Paid, posted entry) | stays Paid; *You cannot reset to draft an expense linked to a posted journal entry.* | **Pass** |
| 18 | Post E4: Mona has no Work Contact | stays Approved; *No work contact found for the employee TEST Expense 37 - Mona (manager), please configure one.* | **Pass** |
| 19 | Post E3 as company-paid with no Payment Method | stays Approved; asks for the Payment Method | **Pass** |
| 20 | Post E1 (employee-paid) | Posted; receipt BILL/2026/00004: Purchase Receipt, Posted, Purchases, partner Ivan's contact, ref the description, Untaxed 100 / Tax 8 / Total 108, Not Paid; items Dr 660600 100 *"TEST Expense 37 - Ivan: TEST E1 Taxi to client"*, Dr 660600 8 *8% S*, Cr 440100 108; Amount Due 108 | **Fail, fixed** — the first run stopped at *Its payment method* (a query on an empty value, §7); after the fix **Pass** |
| 21 | Post E3 (employee-paid, no taxes) | receipt BILL/2026/00005: Dr 660600 60, Cr 440100 60 | **Pass** |
| 22 | Post E2 (company-paid, Bank *Manual Payment*, 216 with 8% S) | **Paid** at once; BNK1/2026/00001: Journal Entry, Bank, Posted, dated the expense date; Dr 660600 200, Dr 660600 16 *8% S*, Cr 210100 Cash At Bank 216 | **Pass** |
| 23 | Payment of 50 to BILL/2026/00004 (existing Register and Confirm) | receipt Partially Paid, Amount Due 58; E1 **In Payment** | **Fail, fixed** — the receipt followed, E1 stayed Posted: the existing matching starts no other workflow (§7). The journal-entry rule run by hand gave In Payment; the payment-driven and hourly syncs were added |
| 24 | Payment of 58, confirmed | receipt Paid, Amount Due 0; E1 **Paid** one minute later (record log: the workflow, In Payment → Paid) | **Pass** |
| 25 | Hourly sync run by hand | each expense with an entry checked; nothing wrongly changed | **Pass** |
| 26 | BILL/2026/00005 reset to draft (Invoices' own button) | E3 stays Posted | **Pass** |
| 27 | BILL/2026/00005 cancelled (Invoices' own button) | E3 Approved, Journal Entry cleared | **Pass** |
| 28 | Post E3 again | Posted, new receipt BILL/2026/00006 (60.00 to reimburse — kept for bank reconciliation) | **Pass** |
| 29 | Buttons per record (server's check, view *All*) | Approved: Post, Refuse, Reset · Posted and Paid: Reset only | **Pass** |
| 30 | Buttons visible in every view | `isAllView` 1 on all five | **Pass** (read back) |
| 31 | Views *To Approve / To Post / To Reimburse* | the right TEST expenses | **Pass** |

**31 tests: 29 pass, 2 failed and fixed.** Browser checks for the owner: the form and its layout, the confirmation on
Post and Refuse, Message showing after a refused press, the board, the two appended controls.

## 6 · Differences from Odoo

1. **No expense report** (`hr.expense.sheet`): 19.0 has none (§ header).
2. **Currency is a text field, MYR.** No foreign-currency expenses.
3. **Refuse Reason is a field on the expense**, filled before pressing Refuse; Odoo asks in a wizard. No chatter message.
4. **Approval routing uses the Expense Approver only** — Odoo also falls back to the department manager (when an
   approver) and the employee's manager's user; the latter is covered because the Expense Approver follows the manager.
   **Who may press Approve is not enforced** beyond "not one's own" (roles: close-out).
5. **Posting skips Odoo's wizard**: the employee-paid receipt goes to the first active Purchases journal by Sequence, dated
   today (Odoo: the company's expense journal, else the first purchase journal; date chosen in the wizard).
6. **A company-paid expense makes a Journal Entry, not a Payments record**: Odoo makes an `account.payment` whose entry is
   in the payment method's journal. Here the entry is in that journal, credits the method's payment account, and has no
   Payment Status. The expense is Paid at once, as in Odoo.
7. **Tax lines go to the expense account**, because no purchase tax in the app has a Tax Account — as Odoo does when a
   tax has none. Once the owner sets one (close-out), the tax line goes there. Only percentage taxes, price included, as
   Odoo's expense taxes are.
8. **The Payment Method has no default.** Odoo picks the first outbound method of the active bank and cash journals; its
   Payment Type here is a lookup, which a workflow condition cannot test.
9. **Analytic Distribution is kept on the expense but not passed to the journal items** (no analytic lines are made).
10. **In Payment** is used while the receipt is Partially Paid, as the enterprise tenant showed; community Odoo says Paid.
11. **Status follows a payment within a minute, or at the next hourly run**, not at once: Invoicing's posting and matching
    workflows are set to start no other workflow (§7). Bank reconciliation (39) updates its expenses itself.
12. **Reset of an expense whose entry is still a draft** clears the link but leaves the draft entry in Invoices (Odoo
    deletes it); deleting is not done by these workflows.
13. Duplicate detection, receipts by e-mail and the mobile scan are not built.

## 7 · Found while building

- **Whether a workflow's writes start other workflows is the writer's own setting** (BUILDING.md › *触发其他工作流*).
  Measured: *Match a document* `6b16255b9f49f7a967bc502a` 1 (only the payment-link workflow), *Book* `6b152b6c406cffbe8acf6637`
  2, *Confirm one document* `6aed2a4a25c83a31540eb6aa` 1 (only MyInvois), *Book one payment* `6b1613c4406cffbe8ad9d1f5` 2,
  *Unreconcile* `6b1631c0406cffbe8ae09f6a` 2; *Payments: number it*, Payments' *Confirm*, *Cancel one document*, *Register
  Payment* 0. So posting and matching never start a workflow on Invoices; Reset to Draft and Cancel do. The fix kept
  their settings: a Payments-triggered sync that waits a minute, and an hourly sync.
- **Payments' Confirm writing Status did not start the payment-driven sync** while that sync's run for the same payment
  (from its creation) was still waiting; the waiting run caught the result. Not isolated further.
- **A query step whose condition value is empty stops the whole run** (status 4, *筛选条件值为空 Record ID*) whatever
  `ifEmpty` says. Set `ignoreEmpty` 1 on the condition (`fn.save_search_node(filters=…, merge=True)`), then guard: the
  step then returns some record, so later steps must branch on the source being empty first.
- **hap-cli `save-action` drops a "clear" write** (it sends no `isClear`, and the server drops an empty value). Save
  the field list raw with `flow_node.save_action_node(…, merge=True)` keeping `isClear: true`, and read it back.
- **The MCP's sub-process step `use_existing` fails** (*内部流程不是草稿*) when the existing sub-process is published, and
  **`copy` makes a sub-process whose start step points at the end** — it would run nothing. Point the step at the existing
  one with `hap workflow node save <wf> <node> --type 16` and `subProcessId` (as 27 did); the copy
  `6b20c1789f49f7a967071b75` was renamed *ZZ obsolete – Expenses Sub - unused copy* and left closed.
- **Buttons made through the MCP had `isAllView` 0 and no views**, so they showed nowhere. Each was re-saved whole with
  only `isAllView` 1 (`create-custom-action --btn-id`, every other key compared equal).
- **A trigger filter "Date is empty" works** (stored conditionId 8); only date comparisons stop a run.
- **Fixed 18 Dec 2026, on the owner's word: *Expenses: the expense follows its journal entry* stopped on every receipt or
  journal entry that is not an expense's.** Its trigger takes every Purchase Receipt and Journal Entry whose Status or
  Payment Status changes, and its first step *Its expense* was set to stop when it finds nothing. A stopped run (status 3,
  *查找节点无数据*) reaches the workflow's owner as *[Workflow error]* — first seen at 19:09 on Casimir's test entry
  HRM/2026/00001 (journal *TEST HR Miscellaneous*), then twice more at 19:15 and 19:17. Nothing was written. Fix, published as
  version 2 at 19:21 app time: *Its expense* now continues when it finds nothing (hap-cli `node save-search --not-found 2`,
  executeType 0 → 2), and a new branch right after it, **Is there an expense?** `6b2516fdbecccd95cfa74cbc` (`node add --type 1
  --place left`), holds the old steps unchanged in path **Yes** `6b2516fdbecccd95cfa74cbd` (*Its expense* Record ID not
  empty, conditionId 7) and nothing in **No expense: nothing to do** `6b2516fdbecccd95cfa74cbe`. Every other step compared
  equal with the backup (`build/backups/workflow-fix-2026-12-6b20bc3c9f49f7a96706b53c-before.json`); the save also set the
  step's `relation` flag false and wrote empty lists for empty keys — 22 other live search steps with the same kind of
  filter carry `relation` false. Tested by running it on a record (`hap workflow trigger -s`): HRM/2026/00001 → *Its
  expense* found nothing → ended, completed, nothing written; TEST receipt BILL/2026/00006 → found E3 → *Paid* → E3 stayed
  Paid (the record log shows Paid → Paid, the write the hourly sync makes anyway).

## 8 · TEST records

Expenses *TEST E1 Taxi to client* `15cc0f0d-d080-4b16-b120-995d22ccd356`, *TEST E2 Hotel paid by company card*
`af642178-1951-4d32-8384-fcee83f70c0e`, *TEST E3 Mileage to the site* `8e56edf5-c275-4259-96ca-e70d0f0602ea`, *TEST E4
Manager's own lunch* `7cadb0cb-23f7-46f4-80d1-4de2e79a190f`. Employees *TEST Expense 37 - Mona (manager)*
`40946366-29e9-490e-a676-55ddf1684a1c`, *… - Ivan* `d47537fa-7115-4892-93e2-b594c46060ec`. Contact *TEST Expense 37 - Ivan*
`b784ec67-8e00-408b-b6c0-92214bfbc061`. Products *TEST Expense 37 - Travel* `cb9f86e0-3a4e-48cc-bc38-6e56edc52e15`,
*- Mileage* `97c1f480-c1dc-4c0e-8957-d39db13e6435`, *- Combo* `fd0f59c3-d354-4751-8b5e-8cf1e8de65e6`, and their variants.
Invoices BILL/2026/00004 `ab9ef4a5-14a8-4e81-817a-14d0e72d1d3c`, BILL/2026/00005 (cancelled)
`457e7584-2cc7-4fc7-8000-951523275c99`, BILL/2026/00006 `8927690e-fbcb-4b5b-968b-cde26afdaa04`, BNK1/2026/00001
`d55fe409-6757-4632-ba75-48a37da2f93a`, with their lines and journal items. Payments PBNK1/2026/00012
`4d3c3e45-fea1-4a16-9d2e-d67a42dea1bc`, PBNK1/2026/00013 `6fd99c75-3c09-4112-b8be-e86acb9aa926`, with their entries and the
reconciliations their matching made. **These took numbers from the real sequences** (BILL 00004–00006, BNK1 00001,
PBNK1 00012–00013): deleting them leaves gaps.

## 9 · Browser test — 20 Dec 2026 (`TEST-RUN-2026-12.md`)

The whole-app browser test ran four expenses of *TEST QA Employee* (Expense Approver: Travis; no Related User) through
the real cycle, every step a click in the app: a per diem (category *TEST QA Travel*, cost RM 80, 660600) reimbursed by
one payment; a hotel bill (*TEST QA Hotel*, 8% S) posted, undone by the accountant (receipt reset and cancelled → the
expense Approved), corrected, re-posted and reimbursed in two payments (In Payment, then Paid); a duplicate claim refused —
first with no reason, which the expense asks for — and reset; a hotel paid with the company card, Paid at once by a Bank
entry, undone and re-posted. Views *To Approve*, *To Post*, *To Reimburse* and the *By Status* board followed each step.

| Found | Fix |
|---|---|
| A new employee had no Work Contact, so Post refused ("No work contact found …") | *Employees: a new employee gets its work contact* (`32-employees.md` §3; F08-1) |
| An expense sent back to Approved by its cancelled entry kept the old Message *You cannot reset to draft an expense linked to a posted journal entry.* | the four *Approved again* steps (cancelled, reversed; here and in *Expenses Sub - One expense follows its journal entry*) also empty Message (F08-2) |
| A company-paid expense read Amount Due 108.00: the lookup reads its journal entry's Amount Due, which a posted entry fills with its total (Odoo: 0) | business rule *Amount Due is not shown on an expense the company paid* `6b27281dbb0a1fd6d9c09bbd` (F08-3); Invoicing's stored value left for Casimir (F08-4) |
