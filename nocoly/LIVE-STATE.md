# Live state of the app — 14 Dec 2026

Read from the live app on **14 Dec 2026** with read-only MCP calls (`get_app_info`, `get_app_worksheets_list`,
`get_workflow_list`, `get_worksheet_structure`, `get_record_list`, `get_role_list`). Nothing was written.
**This file, not the hand-offs in `worksheets/`, says what exists.** The hand-offs record how each piece was
specified and tested in Sep 2026; most of the app was built after them, in the browser, by other administrators.

Re-check live before acting on any figure here: the app moves under you.

**Later on 14 Dec 2026** two things were added, with writes: the **Purchase** section (two worksheets, 20 workflows,
two views — *Purchase in detail* below and `worksheets/24-purchase.md`), and the **Phase 1 re-check** (read-only —
*Phase 1 re-checked live* below). Everything else in this file is the morning's read-only pass.

**Re-read at 19:30 app time, 14 Dec 2026.** The 23 workflows of that work are all published: 18 on Purchase, 2 linking
receipts into Inventory, and 3 for Payment Terms' 100 % check. Purchase holds only test orders (4 orders, 6 lines).
Teh Li Wei changed 8 Inventory workflows between 18:13 and 19:29 (Validate, Create Backorder, No Backorder, two on
Stock Move Lines, and Apply and the count and clear actions on Stock). *Stock Balances* is now named **Stock**. The
four accounting roles are still empty.

**After that read**, Purchase decisions 10–12 were carried out (six form rules, empty amounts read as zero, the
tax rate counting percentage taxes only — `worksheets/24-purchase.md` §3.1). They changed fields and rules, not
workflows: a fresh workflow read matched the 19:30 one byte for byte. **Later still**, after the owner's browser check,
four more rules went onto Purchase Order Lines with a hidden *Order Status* lookup (ten rules in all), and a fifth
TEST order, P00005 (services only, Cancelled, one line), proved them — so Purchase now holds 5 orders and 7 lines. **Then, on decisions 22–25**, a sixth TEST order (P00006) and a TEST vendor
tested the fiscal-position default, two TEST lines were deleted to test the delete paths, descriptions went onto the
four appended controls, and the six older lines got their Order Status: 6 orders, 7 lines. **Last, decisions 26–27**:
To Bill now follows the order's Status (A changed, new workflow J with a sub-process), and a line takes its Unit and
Taxes from the product (a hidden Product Template link, two defaults, new workflow K); one empty leftover workflow was
deleted on the owner's word. Purchase holds 6 orders and 10 lines.

**At 22:00–22:18 app time, CRM (Phase 2)** was re-read and finished through the API (`worksheets/25-crm.md`, *CRM in
detail* below): Orders gained **Opportunity** and Leads its reverse **Orders**, Leads gained a **New Quotation**
button, a **Pipeline** board and two workflows. **Correction: Leads is not empty.** No listing returns a lead —
hap-cli, the MCP and the web app's own list call all answer 0 — but the worksheet holds **22** (18 from before, 4
TEST), counted by the pivot and read one by one. The morning's "0 records" was the listing's answer.

**At 22:35–22:50, the owner's CRM decisions** ("accept all recommendations") were carried out: Leads' title is
Opportunity again (the listing still returns nothing), Lost Reason shows on a lost lead, the stage buttons and Restore
show on more views, the old *Quotation* button is off, and a tidy-up of the configuration worksheets (stages, sources,
sales teams, Archive / Unarchive) — `worksheets/25-crm.md` §8.

**From 23:15 app time, Phases 5–6** were built through the MCP and hap-cli, one module at a time, each in its own new
section at the foot of the menu: **Analytic Accounting** first (`worksheets/26-analytic.md`, *Analytic Accounting in
detail* below), then **Manufacturing** (*Manufacturing in detail*), **Repair** (*Repair in detail*), **Maintenance** (*Maintenance in detail*), **Project** (*Project in detail*), then Maintenance, Project and Timesheet as each section below says. Every
change to an existing worksheet was an append, proved control by control.

**On 15 Dec 2026, 10:52–10:58 app time**, every Date and Date & Time control in EMS was set to show YYYY-MM-DD
(date-times YYYY-MM-DD HH:mm, owner's rule): 139 controls on all 144 worksheets, 50 of them changed on 24 worksheets —
41 in the Phase 5–7 sections, the rest on Leads, Locations, MyInvois Documents and three POS worksheets — and nothing
else. See `DATE-FORMATS-2026-12.md`.

**On 15 Dec 2026, 11:20–15:00 app time, Phase 8 (Finance)** was built through the MCP and hap-cli: **Expenses** in its
own section, **Bank Statements** and **Bank Reconciliation** at the foot of Invoicing (*Expenses in detail*, *Bank
Statements in detail*, *Bank Reconciliation in detail* below; `worksheets/37`–`39`). The only changes to existing
worksheets were two appended controls (Employees +1, Products +1), proved by comparison; Invoicing's workflows were
called from sub-process steps, never changed.

**On 18 Dec 2026, 18:03–18:23 app time, the workflow clean-up** (`WORKFLOW-CLEANUP-2026-12.md`) surveyed all 587 workflows — every draft and published structure, every button, every trigger field — and, on the owner's word, deleted the 8 that were closed, called by nothing and unchanged since 18 Nov, one at a time with a backup each. 31 were listed there for the owner; 548 are in use. **At 18:39–18:47 and 18:53, on the owner's decision, 20 of the 31 were deleted the same way** (the 16 empty button shells, the first activity-plan pair, the ZZ obsolete Expenses copy, the orphan test *Loop*); 11 wait. Nothing else was changed.

**On 19 Dec 2026, 11:25–11:45 app time**, a read-only pass looked at what the other administrators had done since
18 Dec 21:51 — every workflow's run history, who clicked each button, who saved the records that fired the runs.
Both were testing their own changes: Casimir ran two test rounds on Invoicing and pricelists and then deleted his
test data; Teh Li Wei tested his new receipt-allocation buttons on 18 Dec at 21:52–22:00. See *Teammates' testing,
18–19 Dec 2026* below. The app's counts did not change. Nothing was written.

## The app

| | |
|---|---|
| Name | **EMS** — renamed again after 23 Sep 2026 (earlier: ERP Master, then CRM odoo) |
| App id | `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21` — unchanged |
| App remark | "Odoo 19 apps rebuilt on Nocoly HAP. Master app: client apps are copies with unneeded sections removed." |
| Language pack | **简体中文 (zh_hans)** `6b1ffa183766307cd0bd1852`, the only one. Re-translated in full on 22 Dec 2026 (all 8,538 texts of the live app in 5,334 items; dictionary `build/applang_zh_hans.json`, builder `build/applang.py`, notes `worksheets/43-language-pack.md`). The account's app language is English, so the app shows English until a user picks 简体中文 with the globe icon at the bottom of the menu |
| Size | **29 Dec 2026, 14:30 app time: 1,468 workflows (1,436 on, 32 off), 217 worksheets, 26 custom pages, 35 roles (32 of the app's own and HAP's three); business rules and buttons not counted.** New since 27 Dec: Attendances (6 worksheets, 28 Dec). Before that: **27 Dec 2026, 20:00 app time: 1,373 workflows (1,323 on), 211 worksheets, 800 business rules, 338 buttons, 27 custom pages, 34 roles.** Before that: **24 Dec 2026, 15:00 app time: 1,276 workflows (1,202 on)** — owners Casimir 785 · Teh Li Wei 281 · Travis 210; **209 worksheets, 721 business rules (699 on)**, 8,050 fields. The 78 settings of the scan were built that day from Travis's account (`BUSINESS-RULES.md` › *The scan of 24 December*): **Delete is now off on 122 worksheets and batch edit on 41**, 14 system tables cannot be changed by hand, lines are added on their own document only, and 18 workflows have a check more — 8 of Casimir's (*Confirm one document*, *Switch into invoice/credit note*, *The Hard Lock Date is checked*, *Repair - Create Invoice*, *Archive* of accounts, journals, products and variants) and 4 of Teh Li Wei's (*Archive: operation type*, *Order*, *Refresh Replenishment*, *Record Count*). New: *Remove Line* (Bank Reconciliation Lines), *Invoicing - The other lock dates are checked*, *Time Off - A used type keeps its allocation rule*. Teh Li Wei has been building *Replenish on order* on Transfer and Stock Moves since 13:39. Before that: **24 Dec 2026, 10:48 app time: 1,258 workflows (1,192 on)**; at 10:06 **209 worksheets** (two new trials, *TEST PR Trial Orders* and *TEST PR Trial Lines*), 29,869 records, 7,991 fields, 656 business rules (634 on). Between 10:23 and 10:38 Casimir added four rules (two on Invoices about a payment difference; locks on done scraps and done unbuild orders) and a filter on Unit in six manufacturing and repair worksheets. Read whole that morning for the scan (`BUSINESS-RULES.md` › *The scan of 24 December*): totals of invoices, purchase orders and till orders agree with their lines, 349 of 351 posted documents balance (TRS/2026/00025 and 00026 have no journal items), on-hand stock agrees with the stock lines, and the Stock Ledger follows once an hour (*Inventory - stock report sync*), so between two runs it differs; it also holds rows of three goods that are not kept in stock (UAT Meeting Chair, TEST IL Glue, TEST SH Goods), which Stock rightly does not. Before that: **24 Dec 2026, 05:44 app time: 1,250 workflows (1,188 on)**; at 05:46 **207 worksheets, 647 business rules (625 on)**. All 69 proposed rules are settled, 67 live (`BUSINESS-RULES.md`): **Delete is off on 58 worksheets and batch edit on 27**, for administrators too; hap-cli, the MCP, workflows and the *Data Management* view still delete. Before that: **23 Dec 2026, 22:23 app time: 1,211 workflows (1,149 on)** — owners Casimir 749 · Teh Li Wei 255 · Travis 207; 48 new and 46 changed since 20:24, when there were 1,163. **207 worksheets, 601 business rules (581 on)** at 22:56, 36 rules more than at 19:10; seven more from Travis's account by 23:51, three of Casimir's rules changed and one picker filter set (`BUSINESS-RULES.md` › *The eleven*). What failed and what was fixed on 22–23 Dec: `WORKFLOW-ERRORS-2026-12.md`. Before that: **21 Dec 2026, 22:58 app time: 155 worksheets · 631 workflows (626 published, 5 closed) · 32 roles** (custom pages not re-read), re-read with hap-cli's worksheet and workflow lists. Round 2's B–D (`worksheets/41-fifo-perpetual.md`, `42-round2-features.md`) added 4 worksheets — **Project Stages**, **Milestones**, **Analytic Distributions** (hidden from the menu; entered on the invoice) and **Work Orders** — and 28 workflows from Travis's account, one of them a closed, unused copy of a sub-process left by a failed MCP batch, renamed *ZZ obsolete – … (failed MCP batch 21 Dec)* `6b2939e9f628c04aa3173968`. Teh Li Wei is building label printing: worksheets **Label Prints** and **Label Sheet Rows** (made 22:04) and 4 workflows (*Inventory - print a label print*, *Inventory Sub - print labels*, *Print*, *Print Labels*, a Transfer button). Owners now: Casimir 242 · Travis 207 · Teh Li Wei 182. Before that, **21 Dec 2026, 18:47 app time: 149 worksheets · 599 workflows (595 published, 4 closed) · 10 custom pages · 32 roles**, re-read with hap-cli's workflow list and the role list. Round 2 (`TEST-RUN-2026-12.md` › *Round 2*) deleted *Inventory Sub - replenish one rule* and *Inventory - Automatic Putaway* (uncalled sub-processes) and added 13 roles (`worksheets/40-module-roles.md`). Owners now: Casimir 242 · Travis 179 · Teh Li Wei 178. Before that, **21 Dec 2026, 14:55 app time: 149 worksheets · 601 workflows (597 published, 4 closed) · 10 custom pages**, re-read with `get_app_info` and hap-cli's workflow list. The one new workflow is the test run's *Invoicing - A receipt updates the average cost* (Average Cost (AVCO), P4-3); the run also changed *Inventory Sub - Purchase line to Stock Move* (F03-3c, F03-3d — one search step added) and added the option *Average Cost (AVCO)* to Product Categories › Costing Method (all in `TEST-RUN-2026-12.md` › *Fixed in Phase 8*), and made the Shah Alam warehouse's missing Operation Type *Shah Alam: Internal Transfers* (WH/INT/; *Set up so the tests follow the business model*). Before that, **21 Dec 2026, 10:45 app time: 149 worksheets · 600 workflows (596 published, 4 closed) · 10 custom pages**, re-read with `get_app_info` and hap-cli's workflow list. Since 19 Dec 11:30, 23 workflows were made: 19 by the whole-app test run (from Travis's account; listed in `TEST-RUN-2026-12.md` › *Fixed in Phase 8*) and 4 by Casimir. Owners now: Casimir Chiong Ming Yuan 242 · Teh Li Wei 180 · Boon Hong Chai (Travis) 178. Before that, **unchanged on 19 Dec 2026, 11:30 app time**: 149 worksheets · 577 workflows (573 published, 4 closed — the four *ZZ obsolete - … (failed build 18 Dec)*) · 10 custom pages, re-read with `get_app_info` and hap-cli's workflow list (roles not re-read); no workflow added or removed since 21:51, 18 edited (*Last workflow change*). Before that: **149 worksheets · 577 workflows (573 published, 4 closed) · 10 custom pages · 19 roles** — re-read live (`get_app_info`, `get_workflow_list`, `get_role_list`) on **18 Dec 2026, 21:51 app time**. Since the clean-up's 18:53 count, all of it other administrators' work, none a build chat's: **3 new worksheets**, Teh Li Wei's — **Delivery Methods** and **Delivery Price Rules** (Inventory › Warehouse Setup) and **Vendor Pricelists** (Purchase); **25 new workflows**, all Teh Li Wei's (Transfer 8, Stock Move Lines 6, Stock Moves 4, Order Lines 2, and one each on Orders, Packages, Package Types, Delivery Price Rules and Product Categories), 4 of them switched off and named *ZZ obsolete - … (failed build 18 Dec)* (wave groups on Stock Move Lines); and 8 fewer — only 552 of today's workflows predate 18:53, so 8 that existed then are gone, removed by someone other than a build chat (no build commit after 19:23 app time) — Casimir's: on 19 Dec his owner count is 246 − 8 = 238 and none of his eight *TEST Check …* workflows is left. Roles unchanged. Before that: **146 worksheets · 560 workflows (all published) · 10 custom pages · 19 roles** — recounted live (`get_workflow_list`; worksheets at 18:47, roles at 18:23) on **18 Dec 2026, 18:53 app time**, after the owner had the orphan *Loop* deleted too (a test loop over *TEST loop …* records whose worksheet has left the app) and Teh Li Wei published his new *Inventory Sub - push one done move*; 11 wait for the owner. At 18:47, after round 2 of the workflow clean-up, 561 (560 published, 1 closed): on the owner's decision, 19 more were deleted — the 16 empty shells of buttons that run no workflow, *Process Activity Plan Launch* with *Create Activity From Plan Step*, and *ZZ obsolete – Expenses Sub - unused copy* (579 → 561 with one new workflow of Teh Li Wei's, *Inventory Sub - push one done move*, made at 18:46 and still closed); 12 wait for the owner. After round 1, at 18:23: **146 worksheets · 579 workflows (561 published, 18 closed) · 19 roles (no change; the 5 HR roles still have no members)**, recounted live (`get_app_info`, `get_workflow_list`, `get_role_list`), after the **workflow clean-up** (`WORKFLOW-CLEANUP-2026-12.md`): 8 closed workflows that nothing called and nobody had changed since 18 Nov were deleted on the owner's word (3 activity-plan leftovers on Activity Plan Launches, *Tax-included price from the product* and a first copy of *Inventory Sub - Sales line to Stock Move* on Order Lines, first copies of *Inventory Sub - expiry alert for one lot* and, twice, *… ledger rows for one posted line*); 31 more are listed there for the owner, 548 are in use. Just before it: **587 (561 published, 26 closed)** — the 17:38 read plus two more of Casimir's *TEST Check …* (18:04, 18:08). At 17:38 app time: **146 worksheets · 585 workflows (559 published, 26 closed)**, re-read live the same way. The change since Phase 8 is other administrators' work, none of it a build chat's: Teh Li Wei's Inventory barcode rework took out the hidden *System Tables* worksheets **Scan Requests**, **Inventory Commands** and **Inventory Policies** and the custom page **Barcode Scanner**, and added the worksheet **Barcode** (Inventory › Operations); 25 workflows were added (19 Teh Li Wei's on Inventory; 6 of Casimir Chiong Ming Yuan's *TEST Check: past a hundred, …* on Invoices and Journal Items — published, but each runs only on a record whose text reads *TEST HR trial*, and each says "Test only. To be removed.") and 2 deleted (*Inventory - Scan Barcode* on Scan Requests; a switched-off *Unnamed Workflow*). Phase 8 close (148 worksheets · 562 workflows (535 published, 27 closed) · 11 custom pages) — recounted live on 15 Dec 2026 at 14:58 app time, after Phase 8's **Bank Reconciliation**: +1 worksheet (Bank Reconciliation Lines, in Invoicing), +6 workflows, all published (2 run by the Validate and Unreconcile buttons on Bank Transactions, 1 on Bank Reconciliation Lines, 3 sub-processes) — `worksheets/39-bank-reconciliation.md`; the 7th new one, *Inventory Sub - refresh a posted line's stock balance* `6b20e303a418ccd6c09fda10`, was made at 14:49 by another administrator. After **Bank Statements**: **147 worksheets · 555 workflows (528 published, 27 closed)**, recounted live at 13:34 app time: +2 worksheets (Bank Statements, Bank Transactions, in Invoicing), +4 workflows, all published (1 on Bank Statements and the sub-process it calls; 2 on Bank Transactions: create and edit, delete) — `worksheets/38-bank-statements.md`. After **Expenses**: **145 worksheets · 551 workflows (524 published, 27 closed)**, recounted live at 12:40 app time: +1 worksheet, +16 workflows — 15 published (8 on Expenses, 5 of them run by its 5 buttons; 2 on Products, 1 each on Employees, Invoices and Payments; 1 sub-process; 1 hourly schedule) and 1 closed, *ZZ obsolete – Expenses Sub - unused copy* (37 §7). Before Phase 8: **144 worksheets · 535 workflows (509 published, 26 closed)** — recounted live on 15 Dec 2026 after the Phase 7 close-out (last change 07:33 app time), from the same workflow list that gave 490. Phase 7 added 33 worksheets and 50 workflows: Employees +9 · +11, Time Off +6 · +14 (7 of them run by its 7 buttons), Recruitment +7 · +6, Fleet +11 · +9 (2 of them sub-processes), the bridges +5, the close-out +5 (540); then the switched-off *…approved time off is recorded as time spent* was deleted on the owner's word (539, recounted live); then every ZZ obsolete item went — the timesheet v1 and first Archive workflows, and Orders' *Deliver* button with its own switched-off workflow *Deliver* (536: 510 published, 26 closed, recounted live, 15 Dec 2026); then *Deliver*'s own step *Deliver: one product line*, a sub-process nothing else called, on the owner's word (535: 509 published, 26 closed, recounted live). None of Phase 7's is switched off now. The running totals first written here (522, 528, 539, 544, 549) counted Time Off's buttons as workflows and Fleet's sub-processes twice; the real ones were 501 · 515 · 521 · 530 · 535 · 540. Before Phase 7: **111 worksheets · 490 workflows (462 published, 28 closed) · 11 custom pages · 14 roles** after Timesheet (00:57 app time, 15 Dec 2026) — Phases 5–6 added 18 worksheets and 33 workflows; after Project 111 · 488; after Maintenance 107 · 486; after Repair 103 · 484; after Manufacturing 100 · 471; after Analytic Accounting 95 · 459; before them — re-read at 22:50 app time, 14 Dec 2026: the 19:30 read (441 · 414 · 27) plus CRM's 13 and the changes of a Purchase session working at the same time. The morning read, before Purchase: 91 worksheets · 418 workflows (391 published) |
| Last workflow change | **19 Dec 2026, 09:44 app time** (Casimir's *Invoicing Sub - Book one payment*, Payments). Since 18 Dec 21:51, **18 existing workflows were edited, all by Casimir and all published** (`lastModifiedBy` in the workflow list): 00:32–00:44 three — *Inventory - A changed line on a confirmed sales order asks for a delivery*, *Invoicing - Journal items follow their document*, *Orders: swap the lines' taxes when the fiscal position changes*; 09:04–09:44 fifteen — *Order Lines: price from the pricelist*, *Pricelists: chain and loop check*, Invoices' *Confirm one document*, *Invoicing Sub - Book one document*, *Invoicing - The Accounting Date follows the Invoice Date*, *Reset one document*, *Reset to Draft*, *Invoicing Sub - Cancel one document*, *Cancel*, Companies' *Invoicing - The Hard Lock Date is checked*, and Payments' *Invoicing Sub - Reset one payment to draft*, *Reset to Draft*, *Invoicing Sub - Cancel one payment*, *Cancel*, *Invoicing Sub - Book one payment*. He tested each round and deleted the test data (*Teammates' testing, 18–19 Dec 2026*). Teh Li Wei edited none after 21:51. Before that: **18 Dec 2026, 21:51 app time** (Teh Li Wei's *Inventory - a done receipt and its allocation*, Transfer). Between 18:53 and 21:51, **22 existing workflows were edited**: Casimir 17 (MyInvois sending and Consolidate Invoices, *Invoicing Sub - Book one document*, *Journal items follow their document*, Update Taxes and Accounts, fiscal-position tax swaps, re-pricing, Create Invoice, the printed tax lines, his *Loop*), Teh Li Wei 2, and 3 owned by Travis's account: *Expenses: the expense follows its journal entry* (19:21 — the clean-up chat's fix, commit dd81bdd, last edited from Travis's account) and Purchase's *Inventory - Purchase Order creates Receipt* `6b1fcb097550ca82e61c1ab7` and *Inventory Sub - Purchase line to Stock Move* (both 21:18). **Correction, 19 Dec: those two Purchase workflows were last edited by Teh Li Wei**, not from Travis's account — Travis's account only owns them since the Purchase build — in the same minute as his *Inventory - Sales Order creates Delivery* (21:18:30) and his new dropship workflows, beside his new Vendor Pricelists. Re-test a purchase receipt. Before that: **18 Dec 2026, 18:53 app time** (Casimir's *Send To MyInvois*, Invoices). Between 18:41 and 18:53 Casimir edited his printed-tax-line, fiscal-position, re-pricing and invoicing workflows on Orders, Order Lines and Invoices, and Teh Li Wei edited *Inventory - next step after validation* and made and published *Inventory Sub - push one done move*. The clean-up's deletes, 18:19–18:23, 18:39–18:47 and 18:53, edited no workflow that stays (`WORKFLOW-CLEANUP-2026-12.md`). Before that: **18 Dec 2026, 18:08 app time** (Casimir's *TEST Check: past a hundred, a swap*). Before that: **18 Dec 2026, 17:38 app time** (Inventory reservation sub-processes, Teh Li Wei's). Between 15 Dec 15:20 and 18 Dec 17:38, **28 existing workflows were edited** — 24 Teh Li Wei's (Inventory: Validate, Check Availability, Unreserve, Cancel Transfer, reservation, replenishment, Put In Pack, Scrap, Batch Confirm, Generate Serials, ledger lines), and 4 others: Purchase Orders › *Inventory - Purchase Order creates Receipt* `6b1fcb097550ca82e61c1ab7` again (16 Dec 13:43), POS Orders › *POS: Return Stock* `6ae994531dea6a7784dd16ca` (16 Dec 20:42), Order Lines › *Inventory Sub - One line of a confirmed sales order reaches …* `6b10b5ef406cffbe8a9f8afa` (16 Dec 13:49) and Journal Items › *Invoicing Sub - Note a document's outstanding credits and de…* `6b16308037de72479d02c4ed` (16 Dec 19:38). No build chat recorded any of them. Read on 19 Dec from `lastModifiedBy`: *POS: Return Stock* and *Note a document's outstanding credits …* were Casimir's, *One line of a confirmed sales order reaches …* Teh Li Wei's; the Purchase receipt workflow's 16 Dec edit was overwritten on 18 Dec, so its author cannot be read now. Before that: **15 Dec 2026, 15:19 app time** (Transfer › *Create Return*, Teh Li Wei's), re-read live at 15:20. **Seven existing workflows were edited on 15 Dec, 11:24–15:19 app time, and no build chat's notes record it**: Transfer › *Validate* `6ac5a9a7a7d67805999c1b2e` (14:52) and *Create Return* `6ac62016c95312eaa177115e` (15:19); Stock Moves › *Inventory - create remaining moves* `6ac5bc3ff43c1c6efbf4a414` (11:47) and *Inventory - create reverse moves* `6ac6206da7d6780599a421f7` (11:26); Stock Move Lines › *Inventory - Automatic Package Putaway* `6ad581d366b2b75000bc2364` (12:23); and two the Purchase run built (`worksheets/24-purchase.md`): Purchase Orders › *Inventory - Purchase Order creates Receipt* `6b1fcb097550ca82e61c1ab7` (11:24) and Stock Moves › *Inventory - Received quantity to Purchase* `6b1fcb477550ca82e61c367e` (11:26). **Settled 19 Dec:** the workflow list does name the last editor (`lastModifiedBy`, beside the owner) — *Create Return*, both Stock Moves workflows and *Inventory - Received quantity to Purchase* still carry those 15 Dec times and were last edited by Teh Li Wei; *Validate*, *Automatic Package Putaway* and the Purchase receipt workflow were edited again later, so who made their 15 Dec edits cannot be read now. Purchase's receipt and received-quantity tests (24 §8) predate these edits. Earlier: 14 Dec 2026, 19:29 app time (Teh Li Wei, Inventory). Before the day's work it was 10 Dec, and 349 of the 418 workflows had changed after 1 Oct 2026 |
| Workflow owners | **27 Dec 2026, 20:00 app time: Casimir Chiong Ming Yuan 795 (766 on) · Boon Hong Chai (Travis) 311 (292 on) · Teh Li Wei 267 (265 on)**, in both boxes, *Workflow Owner* and *Notify Others* (`build/workflow_owners.py count`; what to do with them at a customer: `TRANSFER-TO-CUSTOMER.md`). By last editor: Casimir 666 · Travis 495 · Teh Li Wei 212. Before that: **19 Dec 2026, 11:30 app time: Casimir Chiong Ming Yuan 238 · Teh Li Wei 180 · Boon Hong Chai (Travis) 159** (since 18:53 on 18 Dec: Teh Li Wei +25 new, Casimir −8 *TEST Check* workflows removed). By last editor (`lastModifiedBy`): Casimir 245 · Teh Li Wei 181 · Travis 151 — the owner is not always the last editor. Before that: **18 Dec 2026, after the clean-up (18:53): Casimir Chiong Ming Yuan 246 · Boon Hong Chai (Travis) 159 · Teh Li Wei 155** (after round 1: 247 · 160 · 172). On 14 Dec: Casimir 242 · Teh Li Wei 161 · Travis 38 — the 23 added on 14 Dec were made through Travis's account |

**The build scripts refuse this app.** `build/hap.py:14` `APP_NAMES = ('CRM odoo', 'ERP Master')` does not include
**EMS**, so every guarded step exits. That is a safe failure: the scripts' assumptions date from Sep 2026 and much of
what they touch has since been changed by hand. Update `APP_NAMES` only after re-reading what a script will save.

## Teammates' testing, 18–19 Dec 2026

Read on **19 Dec 2026, 11:25–11:45 app time**, read-only: every workflow's run history since 18 Dec 21:51 (hap-cli
`instance.get_history_list`, one call per workflow — the endpoint refuses a call without a workflow), run details
(the account that clicked a button or saved the record that fired a run), the workflow list's `lastModifiedBy`, and
record reads. **3,779 runs**: all finished except two that stopped on purpose (*Inventory - Sales Order creates
Delivery* on S00167 and S00168 found no goods line to deliver). Both teammates were testing their own changes;
nothing points at real business use.

**Casimir Chiong Ming Yuan — two rounds on 19 Dec, each deleted afterwards.**

| | Round 1, 00:10–01:20 | Round 2, 08:40–10:15 |
|---|---|---|
| Test data | *TEST HR …*: service lines 001–004, *TEST Quiet line*, *TEST HR Vendor*, *TEST HR Bank*, orders S00161–S00163, invoice HRP/2026/00001 | *TEST PA …*: Customer, Supplier, Bank, product *TEST PA cable*, pricelists *TEST PA One / Two / Three / Apart / 150*, price rules, orders S00164–S00168, invoices PAP/, PAS/ and PAM/2026/…, payment PPAB/2026/00002, about 120 journal items |
| Workflows edited, all published | the 3 of 00:32–00:44 (*Last workflow change*) | the 15 of 09:04–09:44 |
| Buttons clicked | on HRP/2026/00001, 00:49–00:55: Confirm → Reset to Draft → Cancel → Reset to Draft → Confirm → Reset to Draft | 09:27–10:02: Confirm 16 times on invoices (15 still drafts, then PAM/2026/00002 again); Confirm and Create Invoice on S00167 and S00168; Register Payment on PAS/2026/00002 and PAP/2026/00001; Archive and Unarchive twice on account *PA5001 TEST PA closed*; Reset to Draft and Cancel on PAP/2026/00004, PAP/2026/00006, PAM/2026/00002 and payment PPAB/2026/00002 |
| Deleted | 01:00–01:20 | 10:00–10:15 |

- The deleted records answer "does not exist or no permission" to the MCP's `get_record_details` and `resultCode 4` to
  hap-cli's `get_record` (a record that exists answers `1`). All eight orders S00161–S00168 are gone.
- The clean-up deleted price rules with real product names (*myPencil Pro*, *myMac 24"*, *Device Enrolment* …) as well
  as *TEST PA* ones. They were made in the same test: the Price Rules workflows ran 163 times on 19 Dec, against once on
  18 Dec and 3 times on 2 Dec. Price Rules is back to 0 records and Pricelists to 1, as on 14 Dec. The deleted rows
  cannot be read, so that each one was a test row is inferred, not proved.
- Records that stay were last saved by him since 21:51 (a listing sorted by update time, so a lower bound): Chart of
  Accounts 82, Invoice Lines 104, Products 23, Product Variants 7, and 1–3 each on Taxes, Fiscal Positions, Payment
  Methods, Payment Method Lines, Units & Packagings, Countries and Contacts. What changed in them was not read.
- What he is building is read from the workflow names, not confirmed with him: lock dates (*Hard Lock Date*,
  *Accounting Date follows the Invoice Date*), the confirm / reset / cancel paths of invoices and payments, and
  pricelist rules.

**Teh Li Wei — 18 Dec 21:12–22:00, nothing since.**

- He made 10 of the 25 workflows counted under *Size*, all published: dropship — *Sales - a line bought for dropship*
  (21:12) and *Inventory Sub - buy one dropship line* (21:18); receipt allocation (21:50–21:51) — buttons *Allocation*
  and *Assign All* on Transfer and *Assign* on Stock Moves, four sub-processes and *Inventory - a done receipt and its
  allocation*. At 21:18 he also edited *Inventory - Sales Order creates Delivery* and Purchase's two receipt workflows.
- He tested them at 21:52–22:00 on five transfers he made — KUA/IN/00620, KUA/IN/00622, KUA/OUT/00619, KUA/OUT/00621,
  KUA/OUT/00623 — with Mark as To Do, Allocation, Assign All and Validate, and cancelled KUA/OUT/00619 and 00621. The
  five transfers and their five stock moves stay; they are not named TEST.

## Changes made by the whole-app browser test, 19–21 Dec 2026

The run of the *EMS test plan* artifact tested every flow in the browser and, on the user's word, fixed what it found.
Every change is in `TEST-RUN-2026-12.md` (what was wrong, what it is now, the retest); this is the list of what now
exists because of it. Test data is named *TEST QA …*.

| Id | Live change |
|---|---|
| F02-2 | Order Lines › *Goods line* counts goods only (not services or delivery charges) |
| F02-3 | Orders › Invoice Address and Delivery Address pickers show Name, Company, Street, City, State |
| F03-1 | Stock counts' code steps (Record Count, Apply, count selected balances) stamp Malaysian time, not UTC |
| F03-4 | *Inventory - a reordering rule's Warehouse sets its Location*: two steps hand its check the location paths |
| F08-1 | New workflow *Employees: a new employee gets its work contact* `6b270906fde3866cd898eaca`; a switched-off shell `6b2708c5becccd95cfc6a881` named *ZZ obsolete – …* |
| F08-2 | The expense journal-entry workflow and its sub-process empty Message when an expense goes back to Approved |
| F08-3 | Expenses rule *Amount Due is not shown on an expense the company paid* `6b27281dbb0a1fd6d9c09bbd` |
| F09-2 | New workflow *Taxes: Replaces keys follow Replaces* `6b27353ebecccd95cfc7f031` |
| F10-1 | Leads rule *Lost Reason shows on an open or lost opportunity* `6b1fffa66833155b66a6378e` (was: lost only) |
| F11-1 | Fleet's two contract workflows take today's day number from a code step |
| P4-1 | Activity Plans › *Activities To Create* is editable (add, edit, delete), so a plan can get its steps |
| P4-4 | *Inventory - Automatic Package Putaway*: a new step *fast: category rule product* `6b27a226becccd95cfcd15fa` hands the no-rule check the category rule's product as a row id, so a receipt of a product with no category validates when a product putaway rule exists |
| F02-4 | Order Lines › Description defaults to the product's display name, then its Sales Description |
| F03-2 | Workflow *Purchase Orders: a cancelled bill gives its quantities back* `6b28233ce4b29d3f7dc13327` + sub-process `6b282352e4b29d3f7dc133ff`; hidden Invoices flag *Billed quantities given back* `6b28231eee32e0febcef3859` |
| F04-1 / F06-1 | Scrap and Manufacturing Orders: hidden relation *Product Template* (`6b281bf5bb0a1fd6d9c0ecfb`, `6b281bf0ee32e0febcef3851`), Unit defaults from it; MO Operation Type defaults to *Shah Alam: Manufacturing*; Scrap Source Location to WH/Stock |
| F05-1 | POS Configs › Open Session; Sessions › Confirm Opening and Close & Reconcile show in every view |
| F05-2 | Workflow *Sessions: the terminal follows its session* `6b282ac3fde3866cd8a4f5cf` (the till card's Station Status and Active Session) |
| F05-3 | Workflows *POS Payment Methods: a cash method is counted as cash* `6b28118dffa867db91cea5b1` and *… a bank or account method is not cash* `6b281192becccd95cfd0b4d6` |
| F08-4 | Invoices › Amount Due = (Total − Amount Paid) × (1 − hidden *Is a journal entry* `6b2824a760452c88e5547f51`); workflow *Invoices: a journal entry has nothing due* `6b2825a1becccd95cfd20b6b`; 62 entries flagged |
| F09-1 | Invoices › Bills view: left list on Type; a picked type is a new record's Type |
| F09-3 | *Orders: fiscal position from the customer* is update-only; copy `6b280f38fde3866cd8a26f23` for a new order with no position |
| F09-4 | Taxes › main view lists active taxes only |
| F09-5 | Workflow *Invoices: a document made without the form gets the form's defaults* `6b281decffa867db91cf4a66`; the accounting-date workflow also dates a document with no Status |
| P4-5 | Stock Moves › Assign and Detailed Operations not offered on a cancelled move |
| P4-6 | Workflow *Stock Moves: a move joins its document's stock reference* `6b28287ebecccd95cfd23454`; 88 Stock References back-filled |
| F14 | Invoices › Lines window shows *Malaysian classification code*; workflow *Invoices: the amounts follow when lines are removed in the form* `6b281f7bfde3866cd8a39fc9` |
| F02-1 | Workflow *Stock: a line added for a product and place that already has one joins it* `6b2834a3e4b29d3f7dc224b8`: a Stock line typed by hand (no key) for a product/location/lot/package/owner that already has a line is removed and its maker told; otherwise it gets its key |
| F03-3 | *Refresh Replenishment*, *Order* and *Inventory Sub - replenish one rule* count a location with everything under it (path starts with its path; moves inside it are neither incoming nor outgoing); a location with children is no longer refused |
| F03-5 | Workflow *Reordering Rules: a rule with no route takes its product's route* `6b28367dbecccd95cfd28b33` (on a save of Product, Location, Route, Min, Max or Trigger) and sub-process `6b283752becccd95cfd2b1ac` (inner `6b283752becccd95cfd2b569`); with no route that fits, Replenishment Result says Odoo's "No rule has been found to replenish …". Order and the scheduler's flow are unchanged |
| F20-1 | Workflow *Reordering Rules: a rule with no vendor takes its product's first vendor* `6b284778fde3866cd8a61788` (same saves; the product's vendor list, by Sequence then Unit Price) |
| F14 (POS) | POS Orders rule *A posted or cancelled order is fixed* no longer locks Customer; *An invoiced order keeps its customer, cashier and payments* still does (Odoo: the customer is editable until the order has an invoice) |
| F03-3 (rest) | Reordering Rules: hidden *Supply Location* `6b2875973c113f17705e6681` (the rule's location, or the nearest one above it with an active stock rule for its route) and *Supply Check* `6b287599ee32e0febcef396c`; Stock Rules: hidden *Destination Path* `6b2876ad60452c88e554814e`. Workflows *Reordering Rules: a rule finds the location its stock rule supplies* `6b2875b4ffa867db91d3415e` and *Stock Rules: a change has the reordering rules look for their stock rule again* `6b2876f8ffa867db91d356d0`. *Inventory Reordering: Order* searches the stock rule at the Supply Location, sends the move to the rule's own location, and has the step *supply_dest native relation* `6b2888c4e4b29d3f7dc75c14`; *Inventory Sub - Purchase line to Stock Move* sends a reordering rule's line to its shelf (five steps after *The new receipt*); a detailed line's *To* is its move's destination (*Inventory Sub - plan reservation lines*, *… plan one reservation line*, *Inventory - prepare move lines*, *Generate Serials*) |
| F16-1 | Leads › *Stage* shown and editable on the form (was hidden and read-only; only the four stage buttons moved a lead); rule *Stage is fixed on a lost opportunity* `6b2893bf3c113f17705e6c22` |
| F21-1 | *Inventory - reserve after confirmation* › *Open Transfer Only*: a third path, with no steps, for an open transfer whose operation type reserves later (manually, or before a date not yet reached); the sub-process no longer stops and fails its caller |
| Company | NOCOLY SDN. BHD.: Hard Lock Date 2025-06-30 (F17; it cannot be moved back or cleared) |
| Round 2 B | FIFO and Perpetual (at invoicing) valuation: options on Product Categories, Locations › Stock Valuation Account, Stock Moves › Journal Entry, Invoices › Cost of Goods Sold Entry, 5 workflows; Casimir's *Confirm one document* trigger list gained the cost and analytic-lines workflows — `worksheets/41-fifo-perpetual.md` |
| Round 2 C | Operation Types › Type of Operation: *Manufacturing* and *Repair*; the MO and repair pickers list only their kind; Teh Li Wei's push-rule map knows the two codes — `TEST-RUN-2026-12.md` › *Round 2* › *C* |
| Round 2 D | Kits (Teh Li Wei's two sales-line sub-processes branch on a kit bill), repair Remove/Recycle transfers, recurring preventive maintenance, Project Stages and Milestones, Work Orders and backorders, analytic distribution on invoice lines, a product line named after its product — `worksheets/42-round2-features.md` |
| Round 2 E#8 | Casimir's *Invoicing Sub - Match a document* › *Plan the matches*: a document settled by a bank transaction reads Paid with its Last Payment Date |
| Language pack (22 Dec) | zh_hans re-translated from the live app: 3,492 items saved (1,265 new), 4,686 texts changed, read back and re-checked clean; display only, no stored value changed — `worksheets/43-language-pack.md` |

Configuration the run added to test the business way: Operation Types *Shah Alam: Repairs* and *Shah Alam:
Manufacturing* (real, not TEST), account 510900 *TEST QA Export Sales*, fiscal position *TEST QA Overseas* and tax
*TEST QA 0% EXP S* (all three left archived), a maintenance team and category, and settings on the TEST time off type and TEST QA
Employee — `TEST-RUN-2026-12.md` › *Set up so the tests follow the business model*. Findings left for the module
owners are in its *Left for the owners*.

## What is built, by menu section

Records = `get_record_list` total. Fields = business controls, without sections, dividers and system fields; counted
by hand from `get_worksheet_structure`, so the largest worksheets may be off by one or two. Workflows = those whose
trigger worksheet is this one; sub-processes and schedules with no worksheet are counted on the last line.

| Section | Worksheets | Workflows | Closed | Records |
|---|---:|---:|---:|---:|
| Dashboards | 1 | 0 | 0 | 1 |
| Sales | 2 | 50 | 3 | 183 |
| CRM | 8 | 21 | 0 | 59 (Leads 22, of them 4 TEST) |
| Inventory | 26 | 128 | 19 | 1,995 |
| Contacts | 7 | 17 | 0 | 3,600 |
| Products | 6 | 19 | 0 | 96 |
| Invoicing | 19 | 102 | 0 | 766 |
| Activities | 6 | 13 | 4 | 58 |
| Point of Sale (POS) | 16 | 41 | 0 | 78 |
| **Purchase** (added later on 14 Dec) | 2 | 15 (+1 on Stock Moves) | 0 | 10 (all TEST) |
| **Analytic Accounting** (added late on 14 Dec) | 2 | 2 | 0 | 5 (all TEST) |
| **Manufacturing** (added 14–15 Dec) | 5 | 11 (+1 sub-process) | 0 | 15 (all TEST) |
| **Repair** (added 15 Dec) | 3 | 12 (+1 sub-process) | 0 | 7 (all TEST) |
| **Maintenance** (added 15 Dec) | 4 | 2 | 0 | 5 (all TEST) |
| **Project** (added 15 Dec) | 4 | 2 | 0 | 7 (all TEST) |
| **Timesheet** (added 15 Dec, on Analytic Lines, Tasks, Projects) | 0 | 1 (its switched-off first version deleted 15 Dec) | 1 | 5 timesheet lines (TEST) |
| **Employees** (Phase 7, added 15 Dec) | 9 | 9 (+1 schedule, +1 sub-process) | 1 never published (ZZ obsolete) | 19 (all TEST) |
| **Time Off** (Phase 7, added 15 Dec) | 6 | 18 (+1 schedule, +1 sub-process; 1 more on Employees) | 0 | 48 (all TEST) |
| **Recruitment** (Phase 7, added 15 Dec) | 7 | 6 | 0 | 9 (all TEST) + 1 TEST employee |
| **Fleet** (Phase 7, added 15 Dec) | 11 | 9 (+2 sub-processes) | 0 | 16 (all TEST) |
| **Expenses** (Phase 8, added 15 Dec) | 1 | 8 (+1 schedule, +1 sub-process; 2 more on Products, 1 each on Employees, Invoices, Payments) | 1 never published (ZZ obsolete copy) | 4 (all TEST) + TEST employees, products, documents, payments |
| **Bank Statements** (Phase 8, added 15 Dec, at the foot of Invoicing) | 2 | 3 (1 on Bank Statements; 2 on Bank Transactions: create and edit, delete) + 1 sub-process | 0 | 7 (all TEST) + 2 TEST journal entries |
| **Bank Reconciliation** (Phase 8, added 15 Dec, at the foot of Invoicing) | 1 | 3 (2 run by buttons on Bank Transactions, 1 on Bank Reconciliation Lines) + 3 sub-processes | 0 | 15 lines (all TEST) + 12 TEST transactions, 6 TEST vendor bills and credit notes, 11 Reconciliations |
| (no worksheet: sub-processes, schedules) | — | 40 (+1 Inventory, made by another administrator at 14:49 on 15 Dec) + 4 Purchase + 3 Expenses + 1 Bank Statements + 3 Bank Reconciliation | 2 | — |

### What each section amounts to

| Section | State on 14 Dec 2026 |
|---|---|
| **Sales** | Built and in use: 47 orders, 136 lines. Invoice Status and Delivery Status are computed by eight published workflows (Orders, Order Lines, Invoices, Invoice Lines). Closed on 14 Dec: *Deliver* (Orders; deleted 15 Dec), *Tax-included price from the product* and a first copy of *Inventory Sub - Sales line to Stock Move* (Order Lines; both deleted 18 Dec, `WORKFLOW-CLEANUP-2026-12.md`). None is closed now |
| **Invoicing** | Built and in use, and well past the Sep plan: Journal Items, Reconciliations, Accounting Reports and Report Lines, Valuation Adjustments, Fiscal Positions, Payment Methods, and **MyInvois** e-invoicing for LHDN (MyInvois Documents, the *MyInvois Setup* page, MSIC Codes and Companies under Contacts). Nightly jobs: *Amount to pay, as of today* and *Close the stock valuation each night* |
| **Inventory** | Built with working stock data: 263 transfers, 340 moves, 358 move lines, 215 balances, 312 ledger rows. Daily jobs: reservation run, replenishment run, stock report sync, lot expiry alerts, package contents refresh. 19 of its workflows are closed — mostly the sub-steps of Transfers, Warehouses, Locations and Storage Categories. Pages: *Inventory at Date*, *Forecast* (*Barcode Scanner* gone by 18 Dec 2026) |
| **Point of Sale** | Built and lightly exercised: 1 config, 4 sessions, 15 orders, 15 payments, plus the *POS System* terminal worksheet. Categories, Combos, Notes, Printers, Cash Moves and Counted by Method have no records. Nightly job: *Post the sessions each night* |
| **Contacts · Products** | Built. Countries 251 and States 2,130 are seeded. Pricelists has 1 list and **no price rules** |
| **CRM · Activities** | **Built; finished through the API on 14 Dec 2026** (`worksheets/25-crm.md`). Leads holds **22** — 18 from Sep–Nov 2026 (15 *TEST MY - …*, 2 other tests, *Nocoly SDN BHD*) and 4 TEST — but **no listing shows any of them**, so its boards and tables may be empty in the browser (see *CRM in detail*). The 4 closed workflows were the first activity-plan attempt of 23 Sep; all 4, and the published *Create Activity From Plan Step* only they called, were deleted on 18 Dec (`WORKFLOW-CLEANUP-2026-12.md`). The live activity plans run on *Expand Activity Plan Launch* |
| **Purchase** | **Built 14 Dec 2026 through the MCP and tested through the API, not in the browser**: Purchase Orders and Purchase Order Lines, Confirm Order, Create Bill (draft vendor bills in Invoices), Cancel, Set to Draft, Billing Status kept by workflows, views *Requests for Quotation* and *Purchase Orders*. A confirmed order makes its **Inventory receipt** (Shah Alam, Vendors → WH/Stock); a done receipt fills Received Qty (untested — Validate is a button). Four TEST orders. See *Purchase in detail* |

### Custom pages

| Group | Pages |
|---|---|
| Dashboards | CRM Pipeline · Sales Operations · **Sales Performance** · Configuration · Sales Manager · Inventory Operations · Inventory Reporting |
| Inventory | Inventory at Date · Forecast (*Barcode Scanner* gone by 18 Dec 2026; a **Barcode** worksheet in Inventory › Operations instead) |
| Invoicing | MyInvois Setup |

**Sales Performance Dashboard is the "Sales Dashboard" of `worksheets/23-sales-dashboard.md`** — same page id
`6ab353b77e7f0f2333bec7d2` as `ids.json`, renamed and moved out of the Sales menu into Dashboards.

### Roles

Four system roles (管理员, 运营者, 开发者, Member) and fifteen business roles: Accounting Administrator · Accountant ·
Invoicing · Accounting Read-only · Salesperson - Personal Pipeline · Sales Manager · POS Cashier · POS Manager ·
Inventory User · Inventory Administrator · **HR Officer · Employee · Time Off Officer · Recruiter · Fleet Manager** (Phase 7
close-out, 15 Dec 2026; per worksheet, ids in `build/ids.json` › roles). **Only the two POS roles have a member.** The
other thirteen are empty. A per-worksheet role shows a worksheet only when one of its views is readable; the read API
shows every other worksheet as "own records", a placeholder.
The four accounting roles are read cell by cell under *Phase 1 re-checked live* below. **Since 21 Dec 2026 (round 2), thirteen more**, one per Odoo group of the modules built after Phase 1 — Purchase User and Administrator, Manufacturing User and Administrator, Maintenance Manager, Project User and Administrator, Timesheets - Own Timesheets, - All Timesheets and Administrator, Expenses - Team Approver, - All Approver and Administrator — and seven extended (both Inventory roles, the four accounting roles, Employee); the user is a member of all twenty (`worksheets/40-module-roles.md`). 32 roles in all.

### Loose ends seen in passing

- Test records remain: the keyword search "TEST" matches up to 8 Orders, 4 Products and 21 Transfers (any field,
  so an upper bound). **None of them comes from hand-offs 01–23** — see *Phase 1 re-checked live* › TEST records.
  Purchase added its own TEST records later the same day (`worksheets/24-purchase.md` §8).
- Products' relation **ZZ obsolete – Subform (Legacy Operations)** (to a worksheet no longer in the app, no values) was deleted on 15 Dec 2026 (owner: "delete the other ZZ obsolete items too"); 39 → 38 controls.
- Scrap's description says its Product and Scrap Reason relations are pending; both exist.
- Stock References has no records (Inventory Policies is gone by 18 Dec 2026); Price Rules, Fiscal Position Accounts and Recurring
  Plans have none either.

## Phase 1 re-checked live (14 Dec 2026)

Read-only, through the Nocoly MCP. **The Nocoly MCP has no business-rule tool**: interaction and validation rules
can be neither read nor changed through it, so every finding that hangs on a rule says so.

### The five defects of `worksheets/15-ui-conformance.md`

| § | Defect (21 Sep 2026) | Live, 14 Dec 2026 |
|---|---|---|
| 1.1 | Four controls stay editable on a posted document | **Partly re-checkable.** *Auto-post* `6aa9f847e54d2a34fa4dfef8` and *Auto-post until* `…fef9` are now **hidden for everyone** by field permission, so two of the four never show. *Delivery Address* `6aa9f848805aef703286517a` and *Delivery Date* `6aa920d74a73a3142152e696` hang on a rule the MCP cannot read — **browser check** |
| 1.2 | *Auto-post until* shows at At Date | **Changed**: the field is hidden outright. The defect is gone; it is now hidden where Odoo shows it (Monthly, Quarterly, Yearly) |
| 1.3 | The Journal picker is unfiltered | **Built by someone since 21 Sep**: the Journal relation `6aa9f848805aef703286517c` now filters Journals' hidden formula *Journal type name* `6ab517d0e54d2a34fa4ebbd7` (`CONCAT(Type,"")`) equal to Invoices' hidden formula *Journal kind* `6ab517d57d58b0f449559348` (Customer Invoice / Credit Note / Sales Receipt → Sales; Vendor Bill / Credit Note / Purchase Receipt → Purchase; else Miscellaneous), **and** Active = 1, plus a default journal found by a worksheet query. That is the "pair of text bridges" §1.3 called the only possible shape. Not seen in the browser. The two evidence documents: **MISC/2026/00002 no longer exists**; **INV/2026/00004** is now a posted Customer Invoice on Sales (demo data) |
| 1.4 | Auto-post offered on receipts | **Moot**: Auto-post is hidden on every Type |
| 6.6 | The abort toast reads 中止 | **Still fixed.** Journals' *Archive* workflow `6aa9db3116473257ad4c471e`, published v6, last changed 21 Sep 2026: a roll-up of draft entries, then Yes → notice "Cannot archive this journal" / No → archive. No abort node. §6.7 (a green "Operation completed" on a refusal) remains — it is structural |

### Payment Terms' two disabled rules

*Percent total must be 100* `6aab8a2be54d2a34fa4e28c2` and *one line with an early discount* `6aab8a2cbd43f55762c7281a`:
**still disabled, unchanged** — not readable through the MCP; read through hap-cli later that evening. **No workflow took their place** — Payment Terms has only Archive / Unarchive
(17 Sep), Payment Term Lines none. Their roll-ups *Percent total* `6aab89a6e54d2a34fa4e28ac` and *Line count*
`6aab89a6e54d2a34fa4e28ad` are still there, hidden. The data holds: all 10 terms read Percent total 100.000000, the
one early-discount term (2/7 Net 30) has one line, and no term was made after 17 Sep 2026. Since the evening of 14 Dec 2026 (owner's decision 1) a term whose Percent lines do not
come to 100 is ticked *Does not add up to 100%* and listed in a view of that name — it still saves (`10-payment-terms.md` §4).

### TEST records left by hand-offs 01–23

**From the hand-off builds: none.** The keyword "TEST" returns 0 on Contacts, Units, Journals, Invoices, Invoice
Lines, Product Categories, Chart of Accounts, Payment Terms, Payment Term Lines, Countries, States, Taxes, Order
Lines, Incoterms, Contact Tags, Payments, Leads and Pricelists (the search was proved on States: "Selangor" returns
1). The demo reseed (22) removed them, INV/2026/00011 included. **Leads' 0 proves nothing** — no listing of Leads
returns any record (found that evening, `worksheets/25-crm.md` §2.3); the pivot finds 15 leads named *TEST MY - …*
(Teh Li Wei's, 21–25 Sep), *new test* and *test newly gen*, none from a hand-off.

**In hand-off 14's CRM worksheets** — built by hand by Teh Li Wei, reviewed by 14 — three test records remain, none
named `TEST …` (a whole-app scan that evening, below). 14 flagged the first two and asked for them to be renamed or
removed:

| Worksheet | Record | Row id | Made |
|---|---|---|---|
| Sales Teams | *Test* | `4b29825d-fd4a-4a5c-89c2-4298b436356f` | Teh Li Wei, 18 Sep 2026 |
| CRM Tags | *testtest* | `04e9e5d7-c422-46a2-bb4e-758c225d812c` | Teh Li Wei, 18 Sep 2026 |
| Campaigns | *test campaign* | `d6a90389-6e3d-43b3-b919-ea913aef42ae` | Teh Li Wei, 21 Sep 2026 |

**The whole app, scanned the same evening** (hap-cli, the "TEST" fuzzy search on all 93 worksheets: 485 matches, any
field). Apart from the three above, none comes from a hand-off, and all are the owner's to judge:

| Whose | What | Where |
|---|---|---|
| Teh Li Wei, 21–28 Sep | CRM activity tests: *TEST - Initial follow-up*, *TEST - Qualification call*, *TEST - Lead Follow-up Plan* and the activities and launches they started (≈50); one *test* activity by the *Nocoly Test* account | Activities, Activity Plans, Activity Plan Steps, Activity Plan Launches |
| Teh Li Wei, 7 Oct – Dec | Inventory QA: the 4 *QA TEST-INV…* products — *TRACK-UI-20261008 SERIAL-SKU* `17fc6c38-7c32-451f-87b3-813eb2cbdbc2` and *LOT-SKU* `d48a8008-14e3-4c52-8465-308536af830a`, *TRACK-ENABLED-20261007 SERIAL-SKU* `64e7cce7-1f3d-4194-88dd-471e1a7835be` and *LOT-SKU* `83cfeb81-fbde-4351-9d8d-9f5e9d8ac899` (both archived) — their 4 variants `d8ef1719-adf4-43f7-a02d-fb52d97a39bb`, `2fd3cd84-16bd-4089-8f0c-91aa1986d397`, `c20b992d-d59e-453c-8112-8d94d7deb7f1`, `1449e289-dca1-4554-8bc8-75ecaf5d8f2e`, and their lots, moves and stock | Products, Product Variants, Lots & Serial Numbers, Stock Moves, Stock Move Lines, Stock |
| Casimir Chiong Ming Yuan, Nov–Dec | Inventory tests: *TEST 2C receipt*, *TEST 3E in/out/inside/up/scrap* moves on WH and KUA transfers, lot *TEST-12345* | Transfer, Stock Moves, Lots & Serial Numbers, Valuation Adjustments |
| The owner, 3–4 Nov | POS/Inventory QA: serials *TEST-SN-0001…0006*, *TEST serial assignment for untracked QA stock* (6 stock rows), 2 pack operation lots | Lots & Serial Numbers, Stock, Pack Operation Lots |
| This run, 14 Dec | Purchase and Payment Terms TEST data | listed in `CLOSE-OUT-2026-12.md` › *TEST records to delete* |

The rest match only through a related record or a word like "testing" (8 Orders S00119–S00137, Transfers, 3 MSIC
Codes) and carry no test text of their own.

### The four accounting roles

Read with `get_role_details`. **None of the four has a member.** Scopes: 100 every record · 20 own · 0 none.

**Per role — re-read on the evening of 14 Dec 2026** (the four roles' `get_role_details`, 93 worksheets each, parsed
in full). *all* = every record · *own* = HAP's default: its own records, and add, delete own, export · *full* = read,
edit and delete every record, add, export.

| Worksheets | Accounting Administrator | Accountant | Invoicing | Accounting Read-only |
|---|---|---|---|---|
| Contacts · Contact Tags · States · Country Groups · Orders · Order Lines · Invoices · Invoice Lines · Payments | full | read, edit all · add | read, edit all · add | read all |
| Journals · Payment Method Lines | full | read, edit all · add | read all | read all |
| Journal Items | full | read, edit all · add | **own** | read all |
| Accounting Reports | full | read, edit all · add | **own** | read, edit all · add |
| Chart of Accounts · Fiscal Positions · Fiscal Position Accounts · Incoterms · MSIC Codes · Payment Methods · Payment Terms · Payment Term Lines · Product Categories · Products · Product Variants · Reconciliations · Taxes · Units & Packagings | full | read all | read all | read all |
| Countries · Pricelists · Price Rules | read all · export | read all | read all | read all |
| Companies | read, edit all · export (no add, no delete) | read all | read all | read all |
| MyInvois Documents | read, edit all · export (no add, no delete) | read, edit all | read, edit all | read all |
| Report Lines | read all · export | read all | **own** | read all |
| Valuation Adjustments | read all · export | **own** | **own** | **own** |
| POS Configs | read all · export | read all | read all | **own** |
| **58 at HAP's default:** Leads, Stages, Lost Reasons, Recurring Plans, Sales Teams, Campaigns, Mediums, Sources, CRM Tags · Activities, Activity Types, Activity Plans, Activity Plan Steps, Activity Plan Launches · Warehouses, Locations, Routes, Stock Rules, Operation Types, Transfer, Stock Moves, Stock Move Lines, Stock, Stock Ledger, Stock References, Lots & Serial Numbers, Pack Operation Lots, Packages, Package Types, Package History, Putaway Rules, Storage Categories, Storage Capacity Lines, Reordering Rules, Inventory Policies, Inventory Commands, Counted by Method, Scrap, Scrap Reasons, Return Reasons, Batch Transfers, Scan Requests · POS System, POS Orders, POS Order Lines, POS Payments, POS Payment Methods, POS Categories, POS Notes, POS Presets, POS Printers, Sessions, Cash Moves, Coins & Bills, Product Combos, Combo Items · Purchase Orders, Purchase Order Lines | own | own | own | own |

**Fields, per role.** *Accounting Administrator* — nothing hidden; Companies' 38 fields read-only. *Accountant* — no
field restriction. *Invoicing* — hidden: Contacts' Account Receivable, Account Payable and Invoicing tab; Products'
and Product Categories' Income Account, Expense Account and Accounting tab; Chart of Accounts' Journal Items, Debit,
Credit, Balance, Opening Debit, Opening Credit and Opening Balance; Journals' Default, Suspense, Profit, Loss and
Private Share Account; Invoices' Items and Journal Items; Invoice Lines' Account. *Accounting Read-only* — hidden:
Contacts' Account Receivable, Account Payable and Invoicing tab. No role has any other hidden or read-only field.
Custom pages: Accounting Administrator 1 of 11, the others none.

- **The September design holds** (`REVIEWING.md` › Phase 1 · Roles) on every September worksheet. Everything else
  was set later, by someone, or left at HAP's default. **Corrected from the morning's summary:** Fiscal Positions,
  Fiscal Position Accounts and Payment Methods are read-only for the Accountant — only Journals and Payment Method
  Lines give it edit — and MSIC Codes is full for Accounting Administrator.
- **The 58 worksheets at HAP's default** contradict "only Accounting Administrator deletes and exports". Changing
  them needs the owner — role permissions were not approved.
- **System roles:** `get_role_list` shows 管理员 (5 members: Casimir, Teh Li Wei, Oscar Wong, Nocoly Test, Travis),
  运营者, 开发者 and Member (Nocoly Test). **Read-only (只读) is no longer listed.** The Chinese labels may be the
  API's built-in labels rather than the stored English names (`REVIEWING.md` › Phase 1 · Roles); the missing
  Read-only is not explained by that.

## Orders in detail

Read on 14 Dec 2026 (worksheet `6ab09897e43d174ab3752d7b`, alias `quotation`). **47 orders, 136 order lines.**
Odoo's quotations and sales orders are one table here, as in Odoo, split by **Status**. Views: *Quotations & Orders*
and *Templates*. `*` marks a required field.

### Fields, by what they are for

| Group | Fields |
|---|---|
| Header | Number (auto-number, title) · Customer · Invoice Address · Delivery Address · *Quotation/Order Date · Expiration · Payment Terms · *Status — Quotation, Quotation Sent, Sales Order, Cancelled · *Salesperson · *Tax Mode — Tax Excluded, Tax Included · Tags (→ CRM Tags) · Sales Teams |
| Pricing and tax | Pricelist (changing it re-prices the lines) · Fiscal Position (swaps the lines' taxes) · Discount Type — Global Discount (%), Fixed Amount (Whole) · Discount Value |
| Lines and totals | Order Lines (subtable) · Untaxed Amount · Tax · Total (roll-ups of the lines) |
| Invoicing | Journal · Payment Method · Invoice Status — Upselling Opportunity, To Invoice, Fully Invoiced, Nothing to Invoice · Invoices · Invoice Count · Invoicing Closed |
| Delivery | Warehouse (a new quotation starts on Shah Alam) · Delivery Date · Delivery Status — Nothing to Deliver, Not Delivered, Partially Delivered, Fully Delivered · Incoterm · Incoterm Location · Delivery Check |
| Confirmation and signing | Online Signature · Online Payment · Prepayment Percentage · Prepayment Amount · Signing Link · Signature · Signed By · Signed On · Expired · Locked |
| Templates | Create — Create Quotation, Create Template · Is Template · Template Name · Create from Template · Quotation Template (→ Orders) |
| Other | Customer Reference · Source Document · Terms and conditions |
| Printing helpers | Printed tax lines · Printed tax amounts · Printed terms heading · Printed payment terms · Printed expiration label · Printed expiration |
| Hidden helpers | Line counts for invoicing and delivery (Lines to invoice, Lines invoiced, Goods lines, Units left to deliver and others) · template and pricelist lookups · Prices include tax |

### Buttons — 9

Send Quotation · Confirm · Cancel · Set to Quotation · Mark as Sent · Apply Discount · Share for Signature ·
Create Invoice. **Deliver** (switched off since Inventory took over deliveries; renamed *ZZ obsolete – Deliver*) was deleted on 15 Dec 2026 with the other ZZ obsolete items, and its step *Deliver: one product line* `6ab218c1a2c872a5c138ca18` after it (owner: "yes, delete Deliver: one product line"; none of the 49 workflows on Orders and Order Lines called it); deleting the button took its workflow *Deliver* `6ab218bea2c872a5c138c9ca` to the recycle bin with it (`hap workflow restore` brings it back). *Deliver: one product line* is untouched.

### Automations on Orders — 19

| What they do | Workflows |
|---|---|
| Status fields | Invoice Status follows the order's own Status · Delivery Status follows the order's own Status |
| Signing | Signed: confirm the order |
| Templates | A record created as a template is ticked Is Template |
| Prepayment | Prepayment Amount follows the Prepayment · Prepayment follows a typed Prepayment Amount |
| Pricing and tax | Printed tax lines follow the order's tax mode · Re-price the lines when the pricelist changes · A pricelist for an order without one · Fiscal position from the customer · Swap the lines' taxes when the fiscal position changes |
| Invoicing | Invoice one order (sub-process of Create Invoice) |
| Stock and delivery | Sales Order creates Delivery · Stock availability: one quotation (sub-process) · Stock availability: a quotation's delivery date or status changed · A cancelled sales order cancels its open deliveries · A new delivery address reaches its open deliveries · The deliveries of a confirmed sales order follow its lines |
| Data entry | An order made without the form gets what the form fills |

### Automations on Order Lines — 22, 2 switched off

| What they do | Workflows |
|---|---|
| Order status | Invoice Status follows its lines · Invoice Status when a line is deleted · Delivery Status follows its lines · Delivery Status when a line is deleted |
| Totals and printing | Printed tax lines follow the order lines · … when an order line is deleted · Prepayment Amount follows the order lines · … when an order line is deleted |
| Pricing | Price from the pricelist · **Tax-included price from the product — switched off** |
| Discounts and delivery | Discount lines count as delivered · Apply Discount: one product line · Apply Discount: one tax group |
| Invoicing | Create Invoice: one order line |
| Stock and delivery | Stock availability: a quotation line changed · Stock availability: one line · A changed line on a confirmed sales order asks for a delivery check · One line of a confirmed sales order reaches its delivery · Sales line to Stock Move (**one of its two copies is switched off**) |
| Data entry | An order line made without the form gets what the form fills |

Most were built by Casimir Chiong Ming Yuan between 21 Sep and 3 Dec 2026; the two *Inventory Sub - Sales line to Stock
Move* copies and *Sales Order creates Delivery* are Teh Li Wei's (16 Nov 2026). This read lists fields, buttons and
workflows; it does not show form placement, field permissions or the rules on the form.

## Invoices in detail

Read on 14 Dec 2026 (worksheet `6aa90facf363582dd37a62f7`, alias `account_move`). **67 documents, 93 invoice lines.**
As in Odoo, invoices, bills, credit notes and journal entries are one table, split by **Type**. Views: *Invoices*,
*Bills*, *Journal Entries* and *Posted, items differ*. `*` marks a required field.

| By type | Count | By status | Count | By payment (customer and vendor documents) | Count |
|---|---:|---|---:|---|---:|
| Customer Invoice | 29 | Posted | 54 | Paid | 22 |
| Journal Entry | 29 | Draft | 8 | Partially Paid | 1 |
| Vendor Bill | 5 | Cancelled | 5 | Not Paid | 15 |
| Customer Credit Note | 4 | | | | |

### Fields, by what they are for

| Group | Fields |
|---|---|
| Header | *Type — Journal Entry, Customer Invoice, Customer Credit Note, Vendor Bill, Vendor Credit Note, Sales Receipt, Purchase Receipt · Status (read-only) — Draft, Posted, Cancelled · Number (read-only) · Customer / Vendor · Invoice Date · *Accounting Date · Delivery Address · Due Date · Payment Terms · Tax mode — Tax Excluded, Tax Included · *Journal |
| Lines and totals | Lines (the Invoice Lines subtable) · Untaxed Amount · Tax · Total · Amount Due (formula) · Terms and Conditions |
| Payment | Payment Status (read-only) — Not Paid, Partially Paid, Paid, Reversed · Amount Paid (roll-up) · Last Payment Date · Payment Link · Payments and Payment (→ Payments) · Reconciliations · Outstanding Credits and Outstanding Debits (→ Journal Items), each with a notice |
| Accounting | Items (the Journal Items subtable) · Journal Type · Lock Date Notice · Fiscal Position |
| Credit notes | Reversal of · Credit Notes (both → Invoices) |
| Other Info | Customer Reference · Salesperson · Recipient Bank · Payment Reference · Delivery Date · Source Document · Incoterm · Incoterm Location · Preferred Payment Method · Sales Orders (→ Orders) · Auto-post — No, At Date, Monthly, Quarterly, Yearly (now hidden) · Auto-post until (hidden) |
| Point of Sale | POS Orders · POS Session |
| MyInvois | MyInvois State — Validation In Progress, Valid, Rejected, Invalid, Cancelled · Tax Exemption Reason · Customs Form Reference Number · MyInvois Messages · MyInvois Documents |
| Hidden helpers | About 60, at the foot of the form: the Register Payment inputs (amount, method, date, memo, early-discount and difference handling), printing fields, the fiscal-position swap, journal-item checks, payment-link ids, MyInvois ids and consolidation, POS and inventory-closing markers |

### Buttons — 13

Confirm · Cancel · Reset to Draft · Register Payment · Send · Generate a Payment Link · Update Taxes and Accounts ·
Credit Note · Send To MyInvois · Request Cancel · Update MyInvois Status · Switch into invoice/credit note · Add.
All published.

### Automations on Invoices — 23

| What they do | Workflows |
|---|---|
| Terms and dates | Due Date follows the Payment Terms · Payment Terms follow the Customer / Vendor · Due Date of a new invoice with no Customer / Vendor · Payment Terms follow a change of Customer / Vendor · The Accounting Date follows the Invoice Date |
| Tax and fiscal position | Printed tax lines follow the invoice's tax mode · Roll the lines up when the tax mode changes · Fiscal position from the customer · Swap the taxes of lines saved before the fiscal position |
| Payment | The payment method follows the customer · Switch off the payment link once paid |
| Accounting | Journal items follow their document · Sub-processes: Book one document · Match a document · Cancel one document · A journal entry's Total |
| Batch actions | Sub-processes: Confirm one document · Reset one document · Send one invoice |
| MyInvois | Send To MyInvois on Confirm · Sub-process: MyInvois Documents — the invoice follows |
| Other apps | Orders: Invoice Status when an invoice's Status changes · POS: the orders follow their invoice |

### Automations on Invoice Lines — 12

| What they do | Workflows |
|---|---|
| Totals and printing | Roll the lines up into the invoice · … when a line is deleted · Printed tax lines follow the invoice lines · … when an invoice line is deleted |
| Accounts, taxes and price | Fill the account of a new line · Fill the account when the Product changes · The price follows the Unit · Keep the line's tax ids · Sub-process: Account Mapping for a line without a product |
| Credit notes | Sub-processes: Credit Note — one line · Turn a product line's quantity around |
| Other apps | Orders: Invoice Status when an invoice line is deleted |

All 48 workflows are published and all are Casimir Chiong Ming Yuan's, built between 16 Sep and 9 Dec 2026. This read
lists fields, buttons and workflows; it does not show form placement beyond the row order, field permissions or the
rules on the form.

**Added later on 14 Dec 2026 by Purchase:** one control, **Purchase Orders** `6b1fa949a62994a5e39a2cba` (single
relation, the reverse of a purchase order's Bills), appended at row 9999 — 148 → 149 controls, nothing else changed,
proved by an id-by-id comparison. Its place on the form is the owner's. No workflow on Invoices or Invoice Lines
was added or changed.

## Purchase in detail

Built on 14 Dec 2026 through the Nocoly MCP and hap-cli and tested through the API; the owner pressed Validate on a
receipt and the four buttons in the browser, and a 16-point browser check (Claude in Chrome) of the rules, dates,
live tax and notices passed. Section
**Purchase** `6b1fa86eaf1ecb19308211b1`, at the foot of the menu. Odoo's 19.0 source is the reference (no tenant
ever had Purchase). Full requirements, ids and the 45 tests: `worksheets/24-purchase.md`. `*` marks a required field.

| | Purchase Orders `6b1fa8816833155b66a6260a` | Purchase Order Lines `6b1fa8ada62994a5e39a2c66` (hidden from the menu) |
|---|---|---|
| Records | 6, all TEST (P00001 Purchase Order, Fully Billed, 2 bills; P00002 Cancelled, 1 bill; P00003 Purchase Order with receipt WH/IN/00386 Ready; P00004 Cancelled, receipts WH/IN/00387 and WH/IN/00388 both Cancelled; P00005 services only, Cancelled, no receipt; P00006 RFQ, from a TEST vendor with a fiscal position) | 10, all TEST |
| Fields | Order Reference (P + 5 digits, title) · Status (read-only) — RFQ, RFQ Sent, To Approve, Purchase Order, Cancelled · *Vendor · Vendor Reference · *Order Deadline · Expected Arrival · Confirmation Date · Buyer · Payment Terms · Fiscal Position · Incoterm · Source · Billing Status (read-only) — Nothing to Bill, Waiting Bills, Fully Billed · Order Lines (inline table) · Untaxed Amount · Taxes · Total · Terms and Conditions · Bills (→ Invoices) · Bill Count · Requested action (hidden) · Receipts (→ Transfer) | Description (title) · Sequence · *Display Type — Product, Section, Subsection, Note · Product (→ Variants) · Quantity · Unit · Unit Price · Discount (%) · Taxes · Received Qty · Billed Qty (read-only) · To Bill (read-only) · Subtotal · Total · Tax · *Order Reference · Stock Moves (→ Stock Moves) · hidden: Tax rate (Percentage taxes only), Tax rate (all taxes), Non-percentage taxes, Tax rate (first tax), Product Type, Order Status, Product Template |
| Buttons | Confirm Order · Create Bill · Cancel · Set to Draft | — |
| Rules | 4 — a cancelled order's lines closed; Received and Billed shown only on a Purchase Order; Product, then Unit, fixed once confirmed | 6 — the same four on the order's status (through the hidden Order Status lookup), so they hold on a line opened on its own; Unit Price and Discount fixed once billed; Received Qty read-only for goods |
| Views | All · **Requests for Quotation** (every order) · **Purchase Orders** (Status Purchase Order) | All |

### Automations — 23 workflows

| What they do | Workflows |
|---|---|
| Buttons (each writes *Requested action*; Set to Draft acts itself) | Confirm Order · Create Bill · Cancel · Set to Draft |
| What the buttons do | Purchase Orders: Confirm Order · Create Bill (with the sub-process *Create Bill - one order line*) · Cancel |
| Billing | Purchase Order Lines: To Bill follows the quantities · Purchase Orders: Billing Status follows the lines (with the sub-process *Billing Status (one order)*) · Billing Status when the Status changes · Billing Status when a line is deleted |
| Data entry | An order made without the form gets the form's defaults · A line made without the form gets the form's defaults |
| Inventory | Purchase Order creates Receipt (with a sub-process per line) · Received quantity to Purchase · A cancelled purchase order cancels its open receipts (with a sub-process per receipt) |
| Left over | None. Two misbuilt workflows and two empty sub-processes were deleted on the owner's decisions 7 and 21 |

Not built: Send RFQ / Send PO / Print, two-step approval,
Lock / Unlock and role cells (not approved — all four accounting roles
are at HAP's default on both worksheets).

## CRM in detail

Read and finished on 14 Dec 2026, 22:00–22:18 app time, through the Nocoly MCP and hap-cli, tested through the API
(`worksheets/25-crm.md`). Menu section **CRM** `6aacb0cd5255d30a7632278a`: Leads, then a *Configuration* group of
Sales Teams, Campaigns, Mediums, Sources, CRM Tags, Lost Reasons and Stages. Recurring Plans is hidden under
Activities. Built by Teh Li Wei, 18–29 Sep 2026; the Opportunity link, New Quotation, the Pipeline board and two
workflows added on 14 Dec. `*` marks a required field.

### Leads `6aad111de43d174ab374fb5f` (`crm_lead`) — 22 records, none listable

**No listing returns a lead** — hap-cli, the MCP and the web app's own `GetFilterRows`, with or without a view —
while each reads by id and the pivot counts 22: 18 from 21 Sep–17 Nov 2026 (15 *TEST MY - …*, *new test*, *test
newly gen*, *Nocoly SDN BHD*; 3 Won, 1 Lost, 14 Open) and 4 TEST. The title field was the *Stage Name* lookup until
the owner's decision 1 put it back on Opportunity; **the listing still returns nothing**, so that was not the cause.
A note for Nocoly support is drafted in `CLOSE-OUT-CRM-2026-12.md`.

| Group | Fields |
|---|---|
| Header | *Opportunity · *Stage (hidden, read-only, default New) · Expected Revenue · Probability (0–100 %) · Contact · Salesperson · Email · Phone · Expected Closing · Tags (→ CRM Tags) · Priority (stars) |
| Won / lost | Lost Reason (shown only while Status is Lost) · hidden: **Status** — Open, Won, Lost (invented; Odoo computes `won_status`) · Closed On · Active |
| Links | **Orders** (→ Orders, the reverse of Opportunity, added 14 Dec) · Activities · Activity Plan Launches · Parent · Similar Leads |
| Extra Info tab | Campaign · Medium · Source · Sales Team · Referred By |
| Notes tab | Notes |
| Hidden helpers | Stage Name · Stage Days to Rot · Month |

| Views — 5 | Type | Shows |
|---|---|---|
| My Pipeline (opens first) | kanban by Stage | Status Open or Won, and Salesperson is me |
| Forecast | kanban by Month | two date conditions on Expected Closing (not decoded) |
| All Opportunities | table grouped by Stage | every lead |
| Lost | table grouped by Lost Reason | Status Lost |
| **Pipeline** (added 14 Dec) | kanban by Stage, columns in Sequence order | every active lead — not yet visible to the two CRM roles |

**Buttons — 11.** Won · Lost (asks the Lost Reason) ·
Schedule Activity · Apply Activity Plan · **New Quotation** (added 14 Dec: a quotation for the Contact, linked to the
lead; off without a Contact or on a lost lead) — in every view; **Restore** from *Lost* and *All Opportunities*; **New ·
Qualified · Proposition · Won** (stage buttons, Probability 10 / 40 / 70 / 100) from *My Pipeline*, *Pipeline* and *All
Opportunities*; the old **Quotation** (an order through the Contact, not linked) in no view since 14 Dec.
**Rules — 2.** *show child table* (Similar Leads when it has records) · *Lost Reason shows on an open or lost opportunity* (14 Dec; widened from "lost" on 20 Dec so the Lost dialog can ask for the reason — `TEST-RUN-2026-12.md` F10-1).

**Workflows — 11, all published.** The seven button workflows of Won, Lost, Restore and the four stages (each writes
Stage or Status, Active, Closed On, Probability, Lost Reason) · *New Quotation* (14 Dec) · *A won stage wins the
opportunity; leaving it reopens it* (14 Dec, Odoo's `write`) · *A restored opportunity drops its lost reason*
(14 Dec) · *Lead Rotting Alert* (waits the stage's Days to rot — 0 on every stage — and did not start on 14 Dec).

### Configuration

| Worksheet | Records | Note |
|---|---|---|
| Stages | 4 | New 1 · Qualified 2 · Proposition 3 · Won 70 (Is Won) — Odoo's, since 14 Dec |
| Lost Reasons | 4 | all active; one is *TEST CRM 25 lost reason* |
| Sales Teams | 8 | *Sales*, Enterprise, SMB, Channel Partners, Online, Website and Point of Sale (both archived) — Odoo's 7 — and Teh Li Wei's *Test* |
| Campaigns | 1 | *test campaign*, active; no Stage or Tags (*Not built now*, decision 4) |
| Mediums | 5 | Odoo's five, all active — a listing shows Active as 0, wrongly |
| Sources | 14 | Odoo's 14, since 14 Dec |
| CRM Tags | 1 | *testtest* |
| Recurring Plans | 0 | under Activities, hidden; nothing points at it |

Lost Reasons, Recurring Plans, Sales Teams, Campaigns and Mediums have **Archive** and **Unarchive** buttons and an
**Archived** view since 14 Dec, and their main view shows active records only. *No duplicates* stays only where Odoo
has it (CRM Tags, Mediums, Sources; Campaigns' on the name).

**On Orders:** **Opportunity** `6b1ff60ce65be97d24838107` (→ Leads, single, two-way), appended at row 10000 —
placement is the owner's; 82 → 83 controls, nothing else changed (id by id).
**Roles:** *Salesperson - Personal Pipeline* (own leads and orders, configuration read-only) and *Sales Manager*
(every lead and order, configuration editable); neither deletes or exports; **neither has a member**.

## Analytic Accounting in detail

Built late on 14 Dec 2026 through the Nocoly MCP, tested through the API, not in the browser (`worksheets/26-analytic.md`,
8 tests pass). Section **Analytic Accounting** `6b20092baf1ecb19308246c9`. From Odoo's 19.0 source only.

| | Analytic Accounts `6b200945a62994a5e39a40f3` | Analytic Lines `6b20095c6833155b66a63998` |
|---|---|---|
| Records | 2, both TEST | 3, all TEST |
| Fields | *Analytic Account (title) · Reference · Customer (→ Contacts) · *Plan — Projects, Departments, Internal · Active · Debit · Credit · Balance (roll-ups) · Analytic Lines | *Description (title) · *Date · *Analytic Account · *Amount · Quantity · Unit · Partner · User · Product · Financial Account (→ Chart of Accounts) · Category — Other, Customer Invoice, Vendor Bill · Ref. · hidden Debit part, Credit part |
| Views | **Analytic Accounts** (active) · **Archived** · All | **Analytic Items** · All |
| Workflows | an account made without the form gets the form's defaults | a line made without the form gets the form's defaults |

No buttons, no rules. Roles: the new worksheets sit at HAP's default for every role (the owner's).

## Manufacturing in detail

Built 14 Dec 23:26 – 15 Dec 00:20 app time through the Nocoly MCP and hap-cli, tested through the API, not in the browser
(`worksheets/27-manufacturing.md`: 19 tests, 15 pass, 4 failed and fixed). Section **Manufacturing**
`6b200b58c315743199b3efce`. From Odoo's 19.0 source only.

| Worksheet | Id | Records | What it holds |
|---|---|---:|---|
| **Manufacturing Orders** | `6b200bba6833155b66a63a2e` | 6, all TEST | Reference (WH/MO/ + 5) · State (Draft, Confirmed, In Progress, To Close, Done, Cancelled) · Product · Bill of Material · Quantity To Produce · Unit · Quantity Producing · Start · End · Deadline · Responsible · Source · Operation Type · Components / Finished Products Location · MO Readiness · Components / Finished Products Transfer · Production Location · Components and Finished Products (tables of Stock Moves) · hidden Requested action. Buttons **Confirm · Check availability · Produce All · Cancel**; rule *An order is fixed once confirmed*; views *Manufacturing Orders*, *By State* |
| Bills of Materials | `6b200b77050e3b2a11d0d347` | 1 TEST | Product · Product Variant · Reference · BoM Type · Quantity · Unit · Sequence · Active · Components · Operations |
| BoM Lines (hidden) | `6b200b8a6833155b66a63a1a` | 3 TEST | Component · Quantity · Unit · Sequence · Bill of Materials · Consumed in Operation |
| Operations | `6b200b816833155b66a63a10` | 1 TEST | Operation · Bill of Materials · Work Center · Sequence · Duration Computation · Manual Duration |
| Work Centers | `6b200b62050e3b2a11d0d33c` | 1 TEST | Work Center · Code · Time Efficiency · Cost per hour · Setup / Cleanup Time · OEE Target |

**How stock moves:** Confirm makes two Inventory transfers under the order's Operation Type — components WH/Stock →
Production (reserved by Inventory's own *reserve after confirmation*), finished product Production → WH/Stock — and
Produce All runs Inventory's own **Validate** on both, Cancel its **Cancel Transfer**; none of Teh Li Wei's workflows was
changed. **Stock Moves** gained two controls, *Production Order for components* and *for finished products* (80 → 82,
nothing else changed, id by id). **Shah Alam has no Manufacturing operation type**; the tests used a TEST one — the
owner's to create. TEST stock posted: 10 legs and 3 seats received (TEST P00007), 8 legs and 2 seats used, 2 stools and
5 seats made; no journal item booked.

## Repair in detail

Built 15 Dec 2026, 00:22–00:33 app time, tested through the API (`worksheets/28-repair.md`: 12 tests, all pass). Section
**Repair** `6b2017357d1d8660ac2b871b`. From Odoo's 19.0 source only.

| Worksheet | Id | Records | What it holds |
|---|---|---:|---|
| **Repair Orders** | `6b20174da62994a5e39a4485` | 3, all TEST | Repair Reference (WH/RO/ + 5) · Status (New, Confirmed, Under Repair, Repaired, Cancelled) · Customer · Product to Repair · Product Quantity · Unit · Under Warranty · Scheduled Date · Responsible · Priority · Tags · Operation Type · Location · Parts Transfer · Repair Description · Internal Notes · Parts (table) · hidden Requested action. Buttons **Confirm Repair · Start Repair · End Repair · Cancel Repair · Set to Draft**; views *Repair Orders*, *By Status* |
| Repair Parts (hidden) | `6b201759050e3b2a11d0d64e` | 4 TEST | Repair Order · Type (Add, Remove, Recycle) · Product · Demand · Unit · Stock Move |
| Repair Tags | `6b20173a050e3b2a11d0d643` | 0 | Tag Name |

Parts of type Add move through one Inventory transfer per order (Location → Production), reserved on Confirm Repair and
posted by Inventory's own Validate on End Repair; Remove and Recycle parts are recorded only. **No existing worksheet was
changed.** TEST stock used: 1 leg and 1 seat.

## Maintenance in detail

Built 15 Dec 2026, 00:36–00:42 app time, tested through the API (`worksheets/29-maintenance.md`: 10 tests, all pass).
Section **Maintenance** `6b201b3e7d1d8660ac2b8895`. From Odoo's 19.0 source only.

| Worksheet | Id | Records | What it holds |
|---|---|---:|---|
| **Maintenance Requests** | `6b201b646833155b66a63e15` | 2 TEST | Subjects · Stage (New Request, In Progress, Repaired, Scrap — a dropdown of Odoo's four, no stages worksheet) · Equipment · Request Date · Maintenance Type · Priority · Team · Technician · Created by User · Scheduled Date · Duration · Close Date · Description. Views: a board by Stage, *All Requests*, *Calendar*. Workflows: the form's defaults (team and technician from the equipment), and the close date set on Repaired / Scrap |
| **Equipment** | `6b201b567b41a95eb722c1dc` | 1 TEST | Equipment Name · Category · Maintenance Team · Technician · Owner · Assigned Date · Vendor · Vendor Reference · Model · Serial Number · Cost · Warranty Expiration Date · Scrap Date · Note · Maintenance |
| Equipment Categories | `6b201b457b41a95eb722c1d2` | 1 TEST | Category Name · Responsible · Comments · Equipment |
| Maintenance Teams | `6b201b41050e3b2a11d0d681` | 1 TEST | Team Name · Team Members |

No existing worksheet changed. Odoo's shipped team *Internal Maintenance* is not seeded — the owner's.

## Project in detail

Built 15 Dec 2026, 00:43–00:47 app time, tested through the API (`worksheets/30-project.md`: 8 tests, all pass). Section
**Project** `6b201c8f1d1b1d1d415e34a9`. From Odoo's 19.0 source only.

| Worksheet | Id | Records | What it holds |
|---|---|---:|---|
| **Projects** | `6b201ca6a62994a5e39a4650` | 2 TEST | Name · Customer · Project Manager · Tags · Start / Expiration Date · Timesheets · Analytic Account · Active · Description · Tasks Stages · Tasks. A project with Timesheets ticked gets its own analytic account (a workflow) |
| **Tasks** | `6b201cbb7b41a95eb722c2a8` | 3 TEST | Title · Project · Stage · State · Assignees · Priority · Tags · Deadline · Customer · Parent Task · Sub-tasks · Description. Views: a board by Stage, *My Tasks*, *All Tasks*. A task made without the form gets its project's first stage and customer |
| Task Stages | `6b201caee65be97d2483891a` | 2 TEST | Name · Sequence · Folded · Projects |
| Project Tags | `6b201c947b41a95eb722c287` | 0 | Name |

No existing worksheet changed.

## Timesheet in detail

Built 15 Dec 2026, 00:48–00:56 app time, tested through the API (`worksheets/31-timesheet.md`: 9 tests, 7 pass, 2 failed and
fixed). **No worksheet or section of its own**: a timesheet is an Analytic Line with a Project (Odoo's model too).
Analytic Lines gained **Task**, **Project** and **Employee** (a member — there are no employees until Phase 7); Tasks and
Projects gained **Timesheets**, **Allocated Time**, **Time Spent** and **Time Remaining**. Views *Timesheets* and *My
Timesheets* on Analytic Lines. Workflow *a timesheet takes its task's project and the project's analytic account*
`6b201ea07550ca82e62038a3`; its first version `6b201de4a7d279fdd1be7ac4` was switched off and renamed ZZ obsolete, then **deleted** 15 Dec 2026 (a trigger
condition stored wrong), not deleted. Timesheet amounts are 0: no hourly cost without employees.

## Employees in detail

Phase 7, module 1. Built 15 Dec 2026, 01:43–02:10 app time, tested through the API (`worksheets/32-employees.md`: 14 tests,
11 pass, 3 failed and fixed). New section **Employees** `6b202b267d1d8660ac2b8e4f` at the foot of the menu:

| Worksheet | Id | Notes |
|---|---|---|
| **Employees** (`hr.employee`) | `6b202bb1a62994a5e39a4e6f` | 28 business fields + Current Version and six read-only lookups from it; buttons **Archive** (asks the departure reason and date) and **Unarchive**; views *Employees*, *By Department* (board), *Archived*, **Employees (public)** — Odoo's `hr.employee.public` as a view that hides the private fields |
| **Employee Versions** (`hr.version`, hidden from the menu) | `6b202bbd7b41a95eb722c7ad` | Effective Date, contract dates, wage, contract type, salary structure type, working hours; the latest that has started is the employee's Current Version |
| **Departments** · **Job Positions** | `6b202b54050e3b2a11d0dcda` · `6b202b61050e3b2a11d0dcea` | complete name, manager, active-employee counts; job target and forecast |
| Employee Tags · Work Locations · Employment Types · Departure Reasons · Salary Structure Types | `6b202b2c7b41a95eb722c78b` · `6b202b326833155b66a644fe` · `6b202b36050e3b2a11d0dcc7` · `6b202b39e65be97d24838df6` · `6b202b3de65be97d24838e12` | configuration; Odoo's shipped records **seeded at the close-out** (3 · 3 · 12 · 3 · 2) |

Workflows (all published): first version for a new employee `6b202d30a7d279fdd1bf5347`; current version on a version's
change `6b202d0aa7d279fdd1bf5188` and **every night at 00:20** `6b202d77a7d279fdd1bf57a7` (+ sub-process
`6b202d84a7d279fdd1bf5824`); coach follows the manager `6b202cd4a7d279fdd1bf4f79`; a department's new manager takes over its
employees `6b202d44a7d279fdd1bf545d`; complete name `6b202d5fa7d279fdd1bf55d2`; job title follows the position
`6b202d69a7d279fdd1bf564c`; Archive `6b202c7d37de72479d009b0e` and Unarchive `6b202c247550ca82e620fc69` buttons. One misbuilt
first Archive (`6b202c24a7d279fdd1bf41f8`, button `6b202c246833155b66a645eb`) was renamed ZZ obsolete and is now **deleted** (15 Dec 2026); it was shown nowhere, never
published — not deleted**. No existing worksheet changed. TEST records: 1 departure reason, 2 departments, 1 job, 5
employees, 7 versions. **Roles** HR Officer (all), Employee (*Employees (public)*, Hourly Cost hidden, own time off) —
32 §8.
**20 Dec 2026, the whole-app browser test** (`TEST-RUN-2026-12.md` F08-1) added *Employees: a new employee gets its
work contact* `6b270906fde3866cd898eaca` (published, v4): an employee made, or whose name, work email or work phone changes,
while Work Contact is empty gets an active contact linked as Work Contact, as Odoo does — posting its expenses needs it.
An empty CLI-made shell `6b2708c5becccd95cfc6a881` is switched off and named *ZZ obsolete – …*.

## Time Off in detail

Phase 7, module 2. Built 15 Dec 2026, 02:11–02:36 app time, tested through the API (`worksheets/33-time-off.md`: 20 tests,
19 pass, 1 failed and fixed). New section **Time Off** `6b2031b61d1b1d1d415e394e`:

| Worksheet | Id | Notes |
|---|---|---|
| **Time Off** (`hr.leave`) | `6b203231050e3b2a11d0deb0` | a request: working days counted Monday–Friday on save; refused on a mandatory day or beyond the allocation (Status Refused + *Refused because*); linked to the allocation it uses; buttons **Approve · Validate · Refuse · Cancel**; views *Time Off*, *To Approve*, *By Status* |
| **Allocations** (`hr.leave.allocation`) | `6b203223a62994a5e39a4fee` | Time off Taken / Remaining / Available by roll-ups of the linked requests; buttons **Approve · Validate · Refuse**; accrual allocations grow **every night at 00:40** |
| **Time Off Types** · **Accrual Plans** (+ **Accrual Milestones** as its subtable) · **Mandatory Days** | `6b2031c4a62994a5e39a4fc4` · `6b2031db050e3b2a11d0de69` (`6b2031f4050e3b2a11d0dea5`) · `6b2031e2050e3b2a11d0de73` | approval per type: *None needed*, *By Time Off Officer*, *By Employee's Approver*, *both* |

Employees gained **Time Off Approver** (member), which follows the manager's user. 14 workflows, 7 of them run by its 7 buttons, all published (ids in
33 §3). No worksheet from before Phase 7 changed. TEST records: 5 types, 6 allocations, 2 mandatory days, 1 plan + 1
milestone, 15 requests (+1 allocation at the close-out). **Close-out:** Approve needs the employee's Time Off Approver
to be the user, Validate a Notify HR officer (both worksheets; the four lookups made stored); role Time Off Officer —
33 §8.

## Recruitment in detail

Phase 7, module 3. Built 15 Dec 2026, 02:37–02:45 app time, tested through the API (`worksheets/34-recruitment.md`: 11
tests, all pass). New section **Recruitment** `6b203750fe722508bbb60059`: **Applicants** `6b2037886833155b66a649f8` (board by
stage; a hired stage sets the Hire Date and lowers the job's Target; buttons **Refuse** with a reason, **Restore**, **Create
Employee**), Recruitment Stages (Hired Stage flag), Applicant Tags, Refuse Reasons, Degrees, Job Boards (a list), and
Recruitment Sources on the **existing CRM Sources** (one-way; Sources, Mediums and Contacts proved unchanged). Job
Positions gained Interviewers, Job Location, Application Count, Hired; Employees gained Applicants. 6 workflows, all
published. **Close-out:** Odoo's stages, refuse reasons, degrees, tags and job boards seeded; role Recruiter — 34 §6.

## Fleet in detail

Phase 7, module 4. Built 15 Dec 2026, 02:46–02:58 app time, tested through the API (`worksheets/35-fleet.md`: 11 tests,
all pass). New section **Fleet** `6b20392aaf1ecb1930825456`: **Vehicles** `6b20395fa62994a5e39a52d9` (board by State; name
Manufacturer/Model/Plate; Last Odometer = the highest reading; a new driver writes Driver History), Models, Manufacturers,
Model Categories, Vehicle States, Vehicle Tags, Odometer Readings, **Contracts** (expiry a year after the start; status
from the dates; **every night at 00:50** expiring-soon and expired flags on the contract and its vehicle), Services (an
odometer value adds a reading), Service Types, Driver History. 9 workflows + 2 sub-processes, all published. No existing
worksheet changed. **Close-out:** Contracts buttons **Cancel** and **Renew**; the vehicle's two renewal flags follow its
latest-expiring contract not cancelled (`6b207acda7d279fdd1c23dda`); vehicle states and service types seeded; role Fleet
Manager — 35 §6.
**20 Dec 2026, the whole-app browser test** (`TEST-RUN-2026-12.md` F11-1): both contract workflows take today's day number
from a new code step (the Malaysian date, counted like a date's); before, a contract starting today was set New and the
nightly job ran a day late — 35 § *Whole-app browser test*.

## HR bridges in detail

Phase 7, module 5, 15 Dec 2026, 03:00–03:12 app time (`worksheets/36-hr-bridges.md`: 9 tests, 8 pass, 1 not run).
**Appended to existing worksheets, proved control by control**: Analytic Lines + **Employee** (a relation to Employees,
beside the member *Employee*, which is unchanged), **Hourly Cost**, **Time Off**; Equipment + **Used By**, **Assigned
Employee**, **Assigned Department**. On this run's own: Vehicles + Driver (Employee), Future Driver (Employee); Employees +
Equipment, Vehicles, counts; Time Off Types + Timesheet Project / Task (deleted at the close-out). Workflows: a timesheet's employee from its user,
equipment owner, driver ↔ employee, approved time off → one timesheet line (all published); **a timesheet's cost from the
employee's hourly cost — built, NOT published** (Amount is already written by Analytic Lines' defaults workflow; the
owner's decision). **The timesheet's employee is now a real employee.**

**Close-out (15 Dec 2026):** the cost workflow is **published** (tested −200.00 / −100.00). Time spent on time off now
uses the company's **Internal Project / Time Off Task** (appended to Companies, 50 → 52; project *Internal*, task *Time
Off* made and set): new workflows `6b207c88a7d279fdd1c24930` (add) and `6b207ca0a7d279fdd1c24a33` (remove when no longer
approved); the old one and the type's two fields **deleted** (owner's approval, recycle bins). Maintenance Requests +
**Employee** (13 → 14). Analytic Lines' member *Employee* renamed **Timesheet User** (*User* is taken by `user_id`). 36 §5.

## Expenses in detail

Phase 8, module 1. Built 15 Dec 2026, tested through the API up to 12:38 app time (`worksheets/37-expenses.md`: 31 tests,
29 pass, 2 failed and fixed). New section **Expenses** `6b20b4961d1b1d1d415e5636`: **Expenses** `6b20b4bb050e3b2a11d0f8e8`
(`hr.expense` — 19.0 has no expense report): Description, Category (a product with *Expenses*), Employee, date, quantity ×
unit price, taxes included, Paid By, Payment Method, Account, Analytic Distribution, Manager, Status *Draft → Submitted →
Approved → Posted → In Payment → Paid* or *Refused*; buttons **Submit · Approve · Post Journal Entries · Refuse · Reset**;
views *All*, *To Approve*, *To Post*, *To Reimburse*, *By Status*. A category fills taxes, account and cost. Submit routes to
the employee's **Expense Approver** (appended to Employees; follows the manager's user) and approves at once when there is
none. **Post**: paid by the employee → a **Purchase Receipt** to the employee's work contact in the Purchases journal,
confirmed by Invoicing's own *Confirm one document*; paid by the company → a **Journal Entry** in the payment method's
journal, Paid at once. The expense follows its entry: cancelled or reversed → Approved; part paid → In Payment; paid →
Paid — within a minute of a payment, and every hour (Invoicing's posting and matching start no other workflow). Products
gained **Expenses** (`can_be_expensed`; ticks Purchase; off for a Combo or a product not purchased) and the view *Expense
Categories*. Appended controls proved by comparison: Employees +1, Products +1, nothing else moved. 16 workflows (ids in
37 §3), 15 published; the 16th, an unused copy renamed ZZ obsolete, was deleted on 18 Dec 2026 (`WORKFLOW-CLEANUP-2026-12.md`).
**18 Dec 2026, 19:21 app time:** *Expenses: the expense follows its journal entry* no longer stops (and sends its owner a
*[Workflow error]*) on a receipt or journal entry that is not an expense's — a guard branch *Is there an expense?* (37 §7).
**20 Dec 2026, the whole-app browser test** (`TEST-RUN-2026-12.md` F08): four expenses ran the real cycle in the browser.
Two fixes: an expense whose entry is cancelled or reversed goes back to Approved **with Message emptied** (the four *Approved
again* steps of the journal-entry workflow and its sub-process, F08-2); and a new business rule *Amount Due is not shown on
an expense the company paid* `6b27281dbb0a1fd6d9c09bbd` (F08-3) — Amount Due looks up the entry's, and a posted journal
entry stores its total there (F08-4, for Casimir).

## Bank Statements in detail

Phase 8, module 2. Built 15 Dec 2026, tested through the API up to 13:30 app time (`worksheets/38-bank-statements.md`:
17 tests, all pass after 3 fixes). Two worksheets at the foot of **Invoicing**: **Bank Statements**
`6b20c87a050e3b2a11d0fd2d` (`account.bank.statement`: Reference, Date, Journal — Bank, Cash and Credit Card only —,
External Reference, Starting Balance, Ending Balance, Computed Balance, Is Complete, Is Valid, Problem, Previous Statement,
Statement lines, Attachments; views *All*, *With a Problem*) and **Bank Transactions** `6b20c896a62994a5e39a7940`
(`account.bank.statement.line`: Label, Date, Amount, Partner, Reference, Journal, Statement, Journal Currency, Partner
Name, Bank Account Number, Journal Entry, Is Reconciled, Residual Amount, Message; views *All*, *To Reconcile*, *Needs
Attention*). A statement finds the one before it in its journal (by date, then by when it was made) and starts from its
Ending Balance; a gap shows Odoo's message on the statement and on the ones after it, and closes on its own. A
transaction makes its **journal entry** in the Invoices worksheet (bank line on the journal's Default Account, suspense
line on its Suspense Account) and has it numbered and posted by Invoicing's own *Confirm one document*; an edit follows
into the entry in place unless the transaction is reconciled; a deletion sends the entry to Invoicing's *Cancel one
document*. **No existing control or workflow changed**; Journals, Journal Items, Invoices and Contacts proved by
comparison. A transaction is not itself an entry (HAP has no inheritance) — 38 §6. 4 workflows (ids in 38 §3).

## Bank Reconciliation in detail

Phase 8, module 3. Built 15 Dec 2026, tested through the API up to 14:58 app time (`worksheets/39-bank-reconciliation.md`:
25 tests, all pass after 3 fixes; one shows a difference from Invoicing's own matching). **Reconciliations** (the owner's,
Odoo's partial reconcile) is re-used as it is; **there is no full-reconcile worksheet** — a Matching # without `P` stands
for one. New worksheet at the foot of **Invoicing**: **Bank Reconciliation Lines** `6b20d3f1a62994a5e39a7af2` — one record
per document, payment or write-off a bank transaction pays (Label, Transaction, Kind, Status *To Apply → Applied*,
Document, Payment, Account, Partner, Amount, Open Amount, Journal Item, Matched Item, Message, Matching Number). Bank
Transactions gained the lines list, **Has Matches** and two buttons: **Validate** books one counterpart per line in the
transaction's own journal entry (and write-offs on the chosen account), matches documents through Invoicing's own
**Match a document** (so the document's Payment Status, Amount Paid and Amount Due follow, and expenses follow their
receipts), writes the Reconciliation and number itself for a payment's bank-side item, and settles the suspense line;
a line without an amount takes what is open, or only what is left on the transaction (paid in part). **Unreconcile**
(asks first) takes the matches off — sets them to 0 with a note, **does not delete them** — and the suspense line takes
the whole amount again. Tested: full, partial (P-number, Partially Paid), two bills on one line, a 0.50 write-off, a
payment, an expense reimbursement, undo and redo, six refusals. **No existing control or workflow changed**;
Reconciliations, Journal Items, Invoices, Invoice Lines, Payments, Chart of Accounts and Journals proved by comparison.
Customer invoices were not used in tests (posting one sends it to MyInvois). 6 workflows (ids in 39 §3).

## Worksheets
### Dashboards

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| POS System | 1 | 14 | 0 |  |

### Sales

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Orders | 47 (+2 TEST quotations from CRM, S00154–S00155) | 76 (+1 Opportunity) | 28 | 1 |
| Order Lines | 136 | 66 | 22 | 2 |

### CRM

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Leads | 22 (no listing shows them; 4 TEST) | 30 (+1 Orders) | 11 |  |
| Sales Teams | 8 | 7 | 2 |  |
| Campaigns | 1 | 4 | 2 |  |
| Mediums | 5 | 2 | 2 |  |
| Sources | 14 | 1 | 0 |  |
| CRM Tags | 1 | 2 | 0 |  |
| Lost Reasons | 4 (1 TEST) | 2 | 2 |  |
| Stages | 4 | 7 | 0 |  |

### Inventory

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Transfer | 263 | 52 | 30 | 4 |
| Batch Transfers | 8 | 19 | 6 | 1 |
| Scrap | 21 | 26 | 3 | 1 |
| Lots & Serial Numbers | 49 | 15 | 3 | 2 |
| Packages | 26 | 28 | 7 |  |
| Warehouses | 11 | 12 | 5 | 2 |
| Locations | 29 | 25 | 4 | 2 |
| Operation Types | 39 | 45 | 0 |  |
| Package Types | 1 | 16 | 1 | 1 |
| Storage Categories | 7 | 8 | 2 | 2 |
| Scrap Reasons | 1 | 4 | 0 |  |
| Return Reasons | 5 | 4 | 0 |  |
| Routes | 14 | 12 | 0 |  |
| Reordering Rules | 8 | 28 | 6 |  |
| Putaway Rules | 13 | 11 | 0 |  |
| Stock Moves | 340 | 71 | 26 | 1 |
| Stock Move Lines | 358 | 50 | 23 | 2 |
| Stock Balances | 215 | 45 | 10 |  |
| Stock Rules | 9 | 19 | 0 |  |
| Storage Capacity Lines | 6 | 7 | 0 |  |
| Package History | 43 | 22 | 0 |  |
| Stock References | 0 | 4 | 1 | 1 |
| Scan Requests — **gone by 18 Dec 2026** | 3 | 11 | 1 |  |
| Inventory Commands — **gone by 18 Dec 2026** | 214 | 18 | 0 |  |
| Inventory Policies — **gone by 18 Dec 2026** | 0 | 19 | 0 |  |
| Stock Ledger | 312 | 12 | 0 |  |

### Contacts

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Contacts | 24 | 52 | 12 |  |
| Companies | 1 | 46 | 4 |  |
| Contact Tags | 10 | 7 | 0 |  |
| Countries | 251 | 7 | 0 |  |
| States | 2,130 | 7 | 1 |  |
| Country Groups | 10 | 4 | 0 |  |
| MSIC Codes | 1,174 | 3 | 0 |  |

### Products

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Products | 26 | 35 | 6 |  |
| Product Variants | 32 | 27 | 4 |  |
| Pricelists | 1 | 9 | 4 |  |
| Price Rules | 0 | 26 | 3 |  |
| Units & Packagings | 30 | 11 | 2 |  |
| Product Categories | 7 | 14 | 0 |  |

### Invoicing

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Chart of Accounts | 264 | 23 | 7 |  |
| Taxes | 35 | 33 | 3 |  |
| Journals | 11 | 21 | 4 |  |
| Fiscal Positions | 5 | 18 | 2 |  |
| Fiscal Position Accounts | 0 | 9 | 0 |  |
| Payment Methods | 3 | 6 | 0 |  |
| Payment Method Lines | 7 | 16 | 0 |  |
| Payment Terms | 10 (+2 archived TEST) | 13 | 5 |  |
| Invoices | 67 (+3 TEST draft bills later on 14 Dec) | 120 (+1 Purchase Orders) | 36 |  |
| Invoice Lines | 93 | 46 | 12 |  |
| MyInvois Documents | 2 | 26 | 9 |  |
| Payments | 25 | 23 | 11 |  |
| Payment Term Lines | 11 | 7 | 0 |  |
| Incoterms | 11 | 5 | 2 |  |
| Journal Items | 192 | 34 | 3 |  |
| Reconciliations | 38 (25 before Phase 8; the rest from Phase 8's TEST matches, 11 of them #93–#103) | 23 | 1 |  |
| Accounting Reports | 1 | 43 | 7 |  |
| Report Lines | 1 | 35 | 3 |  |
| Valuation Adjustments | 3 | 14 | 0 |  |
| **Bank Statements** (Phase 8) | 3 (TEST) | 18 | 1 |  |
| **Bank Transactions** (Phase 8) | 16 (TEST) | 17 | 4 (2 run by buttons) |  |
| **Bank Reconciliation Lines** (Phase 8) | 15 (TEST) | 16 | 1 (+3 sub-processes) |  |

### Activities

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Activities | 25 | 26 | 6 |  |
| Activity Types | 5 | 17 | 0 |  |
| Activity Plans | 2 | 5 | 0 |  |
| Recurring Plans | 0 | 4 | 2 |  |
| Activity Plan Steps | 4 | 10 | 1 |  |
| Activity Plan Launches | 22 | 23 | 6 | 4 |

### Point of Sale (POS)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| POS Configs | 1 | 28 | 2 |  |
| POS Payment Methods | 2 | 13 | 1 |  |
| POS Categories | 0 | 8 | 0 |  |
| Product Combos | 0 | 8 | 0 |  |
| Coins & Bills | 10 | 3 | 0 |  |
| POS Notes | 0 | 4 | 0 |  |
| POS Presets | 2 | 10 | 0 |  |
| POS Printers | 0 | 9 | 0 |  |
| Sessions | 4 | 33 | 10 |  |
| POS Orders | 15 | 44 | 15 |  |
| POS Payments | 15 | 14 | 5 |  |
| Cash Moves | 0 | 8 | 1 |  |
| Counted by Method | 0 | 9 | 1 |  |
| POS Order Lines | 27 | 23 | 4 |  |
| Pack Operation Lots | 2 | 6 | 2 |  |
| Combo Items | 0 | 5 | 0 |  |

### Purchase (added later on 14 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Purchase Orders | 6 | 22 | 12 |  |
| Purchase Order Lines | 10 | 23 | 5 |  |

### Analytic Accounting (added late on 14 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Analytic Accounts | 2 (TEST) | 9 | 1 |  |
| Analytic Lines | 3 (TEST) | 14 | 1 |  |

### Manufacturing (added 14–15 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Manufacturing Orders | 6 (TEST) | 22 | 10 (4 buttons, 6 others, + 1 sub-process) |  |
| Bills of Materials | 1 (TEST) | 11 | 0 |  |
| BoM Lines | 3 (TEST) | 7 | 1 |  |
| Operations | 1 (TEST) | 8 | 0 |  |
| Work Centers | 1 (TEST) | 10 | 0 |  |

### Repair (added 15 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Repair Orders | 3 (TEST) | 18 | 11 (5 buttons, 6 others, + 1 sub-process) |  |
| Repair Parts | 4 (TEST) | 7 | 1 |  |
| Repair Tags | 0 | 1 | 0 |  |

### Maintenance (added 15 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Maintenance Requests | 2 (TEST) | 13 | 2 |  |
| Equipment | 1 (TEST) | 15 | 0 |  |
| Equipment Categories | 1 (TEST) | 4 | 0 |  |
| Maintenance Teams | 1 (TEST) | 2 | 0 |  |

### Project (added 15 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Projects | 2 (TEST) | 12 | 1 |  |
| Tasks | 3 (TEST) | 13 | 1 |  |
| Task Stages | 2 (TEST) | 4 | 0 |  |
| Project Tags | 0 | 1 | 0 |  |

### Employees (Phase 7, added 15 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Employees | 5 (TEST) | 36 | 5 (2 buttons, 1 never published) | 1 |
| Employee Versions | 7 (TEST) | 13 | 1 |  |
| Departments | 2 (TEST) | 13 | 2 |  |
| Job Positions | 1 (TEST) | 13 | 0 |  |
| Employee Tags · Work Locations · Employment Types · Salary Structure Types | 0 | 2 · 6 · 4 · 3 | 0 |  |
| Departure Reasons | 1 (TEST) | 3 | 0 |  |

### Time Off (Phase 7, added 15 Dec 2026)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Time Off | 15 (TEST) | 19 | 5 (4 buttons) |  |
| Allocations | 6 (TEST) | 27 | 4 (3 buttons) + nightly accrual |  |
| Time Off Types | 5 (TEST) | 15 | 0 |  |
| Accrual Plans · Accrual Milestones | 1 · 1 (TEST) | 7 · 11 | 0 · 1 |  |
| Mandatory Days | 2 (TEST) | 9 | 1 |  |


## Closed workflows

**None on 18 Dec 2026, 18:53 app time.** Teh Li Wei's *Inventory Sub - push one done move* `6b250ee9e4b29d3f7d947e3e` (Stock Moves), closed when it was made at 18:46, was published by 18:49.

Deleted on 18 Dec 2026 (switched off unless marked published): round 1 — Activity Plan Launches › *Create Activity From Launch Step* and two *Unnamed Subprocess*; Order Lines › *Tax-included price from the product* and a first copy of *Inventory Sub - Sales line to Stock Move*; Lots & Serial Numbers › a first copy of *Inventory Sub - expiry alert for one lot*; Stock Move Lines › two first copies of *Inventory Sub - ledger rows for one posted line*. Round 2 — the 16 empty shells of buttons that run no workflow (Transfer › Moves, Returns, Batch, Add a Product; Batch Transfers › Transfers; Locations › Products, Putaway Rules; Lots & Serial Numbers › Location; Package Types › Add a Capacity; Scrap › Stock Operation; Stock Moves › Detailed Operations; Stock References › Stock Moves; Storage Categories › Locations, Add a Capacity; Warehouses › Routes twice — the buttons stay), Activity Plan Launches › *Process Activity Plan Launch*, Expenses › *ZZ obsolete – Expenses Sub - unused copy*; and the published, uncalled Activity Plan Steps › *Create Activity From Plan Step*; then, at 18:53, the published orphan test *Loop* `6adb16fbc097d7e1213cf2fa` (no step called it). Gone earlier: Orders › *Deliver* (15 Dec) and the no-worksheet *Unnamed Workflow* (by 18 Dec).
