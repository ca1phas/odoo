# EMS whole-app browser test run — fixes and findings (19–21 Dec 2026)

The run follows the test plan artifact *EMS test plan* (`nocoly/artifacts/ems-test-plan/`; the log is `log.json`).
Every test is done in the browser. On the user's word ("when got error direct fix it, no need get approval"), errors
are fixed directly with the tool the plan's Fix rules pick, read back, and re-tested in the browser. Backups of
everything replaced are in `nocoly/build/backups/` (not committed). Times are app time (UTC+8).

**What this run missed (added 23 Dec 2026).** It judged each step by the records on screen and never read the
workflows' run history, so a workflow that failed without spoiling a record went unnoticed. In the run's own time 15
workflows had 73 failed runs, and 34 of the 81 workflows that failed on 22–23 December were already faulty when the run
ended (22 Dec, 01:07, 631 workflows; on 23 Dec, 20:24, there were 1,163). Read *failed* and *stopped* in the run history after every
test. Cause and fix of each: `WORKFLOW-ERRORS-2026-12.md`.

## Fixed

| Id | Where (owner) | What was wrong | What it is now | Re-tested |
|---|---|---|---|---|
| F02-2 | Order Lines › *Goods line* (Casimir) | Service and delivery-charge lines counted as goods, so a delivered order stayed *Partially Delivered* | Goods only, and not a delivery charge — see `worksheets/16-orders.md` §17 | S00276 → *Fully Delivered* |
| F02-3 | Orders › Invoice Address, Delivery Address (Casimir) | The pickers showed no name column | Picker columns Name, Company, Street, City, State (`chooseshow` "1" + `chooseshowids`) — §17 | S00277 picked by name; WH/OUT/00627 carries it |
| F03-1 | Stock counts: *Record Count* › Count, *Apply* › Plan and Recheck Plan, *Inventory - count selected balances* › Plan and Recheck Plan (Teh Li Wei) | The code steps stamped `new Date().toISOString()` — UTC — so an applied count's move line was dated 8 hours early, and Last Count Date was the day before between 00:00 and 08:00 | `new Date(Date.now()+8*3600*1000)`, the form the app's other Inventory code steps use. The MyInvois steps keep UTC on purpose | Count applied 01:13 → move line 01:13, Last Count Date 2026-12-20 |
| F03-4 | Reordering Rules › *Inventory - a reordering rule's Warehouse sets its Location* `6b221398a418ccd6c0bc340a` (Teh Li Wei) | Its check compares location paths, but was handed the Location and the warehouse's View Location as relations, which reach a code step as row ids — so every chosen location was replaced by the warehouse's stock location | Two new steps, *The view location* and *The chosen location*, hand the check their Full Location Path; the code is unchanged | REO/00013 kept WH/Stock/Shelf 2; moving it to Kuala Lumpur Warehouse reset it to KLU/Stock |
| F08-1 | Employees › new workflow *Employees: a new employee gets its work contact* `6b270906fde3866cd898eaca` (Travis, HR build) | A new employee got no Work Contact (a known gap, `worksheets/34-recruitment.md` §5 item 3), so *Post Journal Entries* on its expenses refused: "No work contact found for the employee". Odoo makes the contact when the employee is created or given a work email or phone | An employee created, or whose Employee Name, Work Email or Work Phone changes, while Work Contact is empty → a Contacts record (name, work email, work phone, Active, Address Type Contact), linked as Work Contact. Built with the Nocoly MCP, because the hap CLI cannot write the trigger condition *Work Contact is empty*. The browser re-test found three faults, each fixed with the hap CLI and published: the MCP stored the link step's record as text (Work Contact read "Deleted"); the contact was made archived (a workflow gets no form defaults); a new employee with no email or phone did not fire | TEST QA New Hire 3 (made with name and company only) got an active contact with Casimir's receivable 220100 and payable 440100; TEST QA New Hire 2 (by phone) and TEST QA Employee (by email) got theirs |
| F08-2 | Expenses › *Expenses: the expense follows its journal entry* `6b20bc3c9f49f7a96706b53c` and *Expenses Sub - One expense follows its journal entry* `6b20c035a7d279fdd1c7313b` (Travis, Phase 8) | When an expense's entry was cancelled or reversed, the expense went back to Approved but kept the Message of the last refused button ("You cannot reset to draft an expense linked to a posted journal entry."), which was then untrue | The four *Approved again* steps also empty Message (hap CLI; read back; both republished) | *TEST QA Hotel paid with the company card*: Reset refused, its entry BNK1/2026/00016 reset and cancelled → Approved, no entry, no message; posted again → BNK1/2026/00017, Paid |
| F08-3 | Expenses › new business rule *Amount Due is not shown on an expense the company paid* `6b27281dbb0a1fd6d9c09bbd` (Travis, Phase 8) | A company-paid expense read *Amount Due 108.00* — "what is still to be reimbursed to the employee" — though nothing is owed. It looks up its entry's Amount Due, and a posted journal entry stores its total there (F08-4) | Amount Due hidden when Paid By is Company, as Invoicing hides it on journal entries with its own rule. Written with the hap CLI (`worksheet save-rule`; the Nocoly MCP has no business-rule tool); Expenses had no rules before | The company-paid expense shows no Amount Due; the reimbursed per diem still shows 0.00 |
| F09-2 | Taxes › new workflow *Taxes: Replaces keys follow Replaces* `6b27353ebecccd95cfc7f031` (Casimir) | A fiscal position swaps a tax through the replacing tax's hidden *Replaces keys*, which only the build's script had filled. Replaces set on the form left them empty, so a quotation given an export fiscal position lost its 8% S instead of taking the export tax (S00281: Tax 0.00, a line with no tax) | When Replaces changes, a get-records step reads the taxes it names and a code step writes their keys into Replaces keys (hap CLI; its first version wrote the count, "2", because a multi-record relation reaches a code step as its count — fixed and republished the same hour). Every other tax's keys were read and match its Replaces | S00281 set to TEST QA Overseas → line tax TEST QA 0% EXP S; Replaces 8% S + 6% S → 8% S → back, keys following; S00283 for a customer abroad → TEST QA 0% EXP S, and its draft invoice line on 510900 TEST QA Export Sales |
| F10-1 | Leads › rule `6b1fffa66833155b66a6378e`, renamed *Lost Reason shows on an open or lost opportunity* (Travis, CRM close-out) | *Lost* asks for a Lost Reason while the lead is still Open, but the rule showed the field only when Status was Lost, so the dialog opened empty and could not take a reason. Odoo's Lost wizard asks for it | The rule shows Lost Reason when Status is Open or Lost (won leads still hide it) — hap CLI, read back | *TEST QA Opportunity - lost to a competitor*: Lost asked for the reason (TEST CRM 25 lost reason) → Lost view; Restore cleared it |
| F11-1 | Contracts › *Contracts: name, expiry and status from the dates* `6b2039cea7d279fdd1c02a35` and *Contracts: expiring and expired each night* `6b203a51a7d279fdd1c03310` (Travis, Phase 7) | Today's day number came from the current date-time, which counts one lower than a date (HAP counts a date's days from 2000-01-01 with both ends: 20 Dec 2026 is 9851). So a contract starting today was set **New** (Odoo: Running), and the nightly job moved starts and expiries a day late | A new code step *Today in Malaysia as a day number* (Malaysian date, counted the same way) feeds the old step, now a formula, so every condition that reads it is unchanged. Hap CLI; the code step's output registers only after a test run (`flow_node.test_code`); both published 13:25 | A new Omnium contract for TEST QA 1234 starting today → **Running**; Renew → a renewal from 2027-12-21 to 2028-12-21, New; Cancel → Cancelled |
| P4-1 | Activity Plans › *Activities To Create* `6ab0d0897d58b0f449316ca8` (Teh Li Wei, Activities) | The plan's step table was read-only, with add, edit and delete switched off — even on a new plan — so no plan could get a step and *Apply Activity Plan* had nothing to apply. Odoo edits a plan's steps on the plan form | Field permission unrestricted; add, edit, delete and single-row editing on. One version-pinned save of that control, every other control compared unchanged (hap-cli; backup `activity_plans_controls_pre_steps_editable_*`) | *Add a row* shown on a saved and on a new plan; step *TEST QA welcome call* (Call, Ask at Launch, 1 day after the plan date); *Apply Activity Plan* (under More) on *TEST QA Opportunity - lost to a competitor* → the activity, due 21 Dec, for Travis; *Reschedule* → 23 Dec 10:00 |
| P4-4 | Transfer › *Validate* › sub-process *Inventory - Automatic Package Putaway* `6ad581d366b2b75000bc2364` (Teh Li Wei) | A receipt of a product with no category could not be validated once any putaway rule with a product existed for its shelf: every run stopped at *Package Putaway - no-rule shortcut check* with "他表字段配置异常 null" (WH/IN/00651, 8 runs from 15:10). The *fast: category rule* search ignores an empty category, so it found the TEST QA product rule, and the code step was handed that rule's Product — a relation to Product Variants, whose title is built from a lookup. A relation read as text in a code step stops the run when its target's title is a lookup (`39-bank-reconciliation.md` §7). The code only asks whether the rule has a product | A new step *Package Putaway - fast: category rule product* `6b27a226becccd95cfcd15fa` fetches the rule's product, and the code's input *cprod* is now that product's row id; the code is unchanged (hap CLI; backup `wf_package_putaway_before_p4_4b_*`; published 17:38). A first fix, on the shelf's storage category, was published at 17:22, did not cure it and was undone at 17:38; no other receipt ran in between | WH/IN/00651 › Validate → Done at 17:41; the 5 TEST QA Part went to WH/Stock/TEST QA Bin A1 in PACK/00042 (the rule's shelf, within its storage category's capacity of 100); *Assign All* ran |

hap-cli 0.9.24's `flow_node.save_node` base64-encodes a code step's `code` itself: pass plain text (BUILDING.md's
older note says to encode it). A first F03-1 save double-encoded one draft; it was re-saved before publishing.

## Found on 19–20 Dec and first left for the owners

On 20 Dec the user asked for these to be fixed too ("Ignore the owner, just run and test it … if error just fix it"):
see **Phase 8** below for what each became. The table is kept as it was found.

| Id | Owner | Finding |
|---|---|---|
| F02-1 | Teh Li Wei | Stock lets two lines exist for the same product and location; a count on the hand-made duplicate never becomes applicable |
| F02-4 | Casimir | An order line made in the form takes Description only from the product's Sales Description (Product → Product Template → Sales Description), so most lines are blank and titled "Unnamed". Odoo starts the line with the product's name |
| F03-2 | owner (known) | A cancelled vendor bill leaves its purchase order *Fully Billed*: Billed Qty is stored and only grows (`worksheets/24-purchase.md`, known divergence). Create Bill is then not offered again |
| F03-3 | Teh Li Wei | Replenishment works only on a **leaf** location with a stock rule for that exact location: *Refresh Replenishment* refuses a location with children ("Refresh supports one leaf Internal Location only"), and *Order* refuses a location whose rule sits on a parent ("Order needs exactly one matching Stock Rule"). Odoo counts children and walks up to the parent's rule. So no rule in Shah Alam Warehouse (WH/Stock has Shelf 1 and 2) can be refreshed or ordered; KLU/Stock works |
| F04-1 | Teh Li Wei | A new Scrap does not fill its required Unit from the product; Odoo does |
| F05-1 | POS owner | *Open Session* (POS Configs), *Confirm Opening* and *Close & Reconcile* (Sessions) are set to show in no view, so they cannot be pressed from the worksheets; the POS System till does the same work (*Count cash & start*, *Close & reconcile*) |
| F05-2 | POS owner | The till's terminal cards do not follow the sessions: TEST QA Terminal read Closed with no session while POS/2026/00042 was In Progress, and Terminal 01 shows the closed POS/2026/00018 instead of the open POS/2026/00040 |
| F05-3 | POS owner | A POS payment method's *Is Cash Method (1=Yes, 0=No)* is a plain number defaulting to 0 that must be set by hand; until it is, a new cash method's sales count as card/bank and the drawer's expected cash is wrong. Odoo derives it from the method's type |
| F03-5 | Teh Li Wei | *Order* on a rule with no Route stops at *matching_rule_count* ("筛选条件值为空 Route") with no message. Odoo uses the product's or warehouse's route when Route is empty (`stock_orderpoint.py` `effective_route_id`) |
| F06-1 | Travis (Manufacturing build) | A new Manufacturing Order does not fill Unit, Operation Type, Components Location or Finished Products Location from the product and the warehouse; the user must pick all four. Odoo fills them |
| F07-1 | Teh Li Wei (Operation Types) · Travis (Repair build) | *Type of Operation* offers only Receipt, Delivery, Internal Transfer and Dropship — no Repair and no Manufacturing kind. The run made two real types with the Internal Transfer kind (below) so a repair and an MO could run as a business would |
| F08-4 | Casimir | A posted **journal entry** stores its signed total as Amount Due (BNK1/2026/00016 and 00017: 108.00 each; the payments' entries PBNK1/2026/00015–00017: −160.00, −100.00, −94.40; read with the Nocoly MCP). Odoo counts only an invoice's payment lines, so an entry has 0 due. Invoicing's form hides the field on entries, but any lookup, view or report that adds up Amount Due over all documents counts them; F08-3 works around it on Expenses |
| F09-1 | Casimir | A new record made from the **Bills** view starts as a *Customer Invoice* in the Sales journal; the user must switch Type to Vendor Bill. Odoo's Bills menu makes a vendor bill. A bill saved without the switch is a customer invoice, which MyInvois sends when it is confirmed |
| F09-3 | Casimir | A fiscal position picked by hand on a new quotation is replaced on save by *Orders: fiscal position from the customer* (S00282 was saved with MY Domestic, not the TEST QA Overseas chosen). Odoo keeps a position the user picks and recomputes it only when the customer or delivery address changes. The customer's own fiscal position works (S00283) |
| F09-4 | Casimir | The main Taxes view lists archived taxes (Exempt A–C and IM S were there already). Odoo's tax list hides them |
| F09-5 | Casimir | A bill imported from Excel with *Trigger Workflow* keeps an empty Accounting Date, a required field: *Invoicing - The Accounting Date follows the Invoice Date* ran and changed nothing (its Due Date did follow the payment terms). Odoo dates a bill from its invoice date |
| P4-2 | Teh Li Wei | A receipt typed by hand (*Add a Product*, *Mark as To Do*) is Ready but keeps Quantity 0, and Validate says "Nothing to validate: every operation has quantity 0". Odoo 19 fills a ready receipt's quantity with its demand. *Put In Pack* sets it |
| P4-3 | Casimir (valuation) · Teh Li Wei | Product Categories offers one Costing Method, *Standard Price*, and one Inventory Valuation, *Periodic (at closing)*. Odoo offers Standard, Average (AVCO) and FIFO, and Periodic or Perpetual |
| P4-5 | Teh Li Wei | A cancelled stock move still offers *Assign* and *Detailed Operations*; *Assign* ran on WH/OUT/00652's cancelled move and left it Cancelled (no stock reserved). Odoo offers neither on a cancelled move |
| P4-6 | Teh Li Wei | *Stock References* holds no records: nothing in the app makes one, so its *Stock Moves* button has nothing to show. Odoo 19 makes a stock reference for the moves of a sales order, a manufacturing order or a POS order (`sale_order_line.py:410`, `mrp_production.py:1126`, `pos_order.py:1911`) |

## Phase 8 — fix and finish (20–21 Dec)

The user's word of 20 Dec: approve all, fix the findings once left for the owners, finish what was not done, test the
whole app on the business model, keep the artifact updated. Flows F13–F21 in the artifact; logs p44–p101. Result: all
21 flows pass. The last check, F16's Lead Rotting Alert, passed on 22 Dec: one day after the move it sent its in-app notice (11:39:17, log p115).

**Every failed step is resolved** (21 Dec, 16:05 app time). The log holds 2,342 steps; 361 of them failed when first run. Each one is remarked on the artifact's *Failed steps* tab with how it was resolved and, where it applies, when it passed again (built by the run's `resolve.py` into `artifacts/ems-test-plan/resolutions.json`): an app error, fixed, then passed again — 61; a test script slip, done again — 170; the rule checker misread the form, checked by eye — 79; the check expected the wrong thing and the app was right — 36; Odoo's own rule, done the business way — 15. None is left without a rerun or a proof. The last one decided rather than fixed — W051, a category at Average cost (P4-3) — was built and passed.

### Fixed in Phase 8

| Id | Where | What was wrong | What it is now | Re-tested in the browser |
|---|---|---|---|---|
| F02-4 | Order Lines › Description (default) | Started only from the template's Sales Description, so most lines were blank | Product display name, a line break, then the Sales Description (Odoo's `get_product_multiline_description_sale`) | see F09-3 below (same quotation) |
| F03-2 | new workflow *Purchase Orders: a cancelled bill gives its quantities back* `6b28233ce4b29d3f7dc13327`, sub-process `6b282352e4b29d3f7dc133ff`, hidden flag Invoices › *Billed quantities given back* | A cancelled vendor bill left its order *Fully Billed* (Billed Qty only grew) | On Cancel each product line of the bill takes its quantity off the order line's Billed Qty (not below 0) and the flag is set; brought back from Cancelled, the quantities are billed again and the flag cleared | BILL/2026/00012 reset and cancelled again: P00025 *Fully Billed* → *Waiting Bills* |
| F04-1, F06-1 | Scrap and Manufacturing Orders: hidden one-way relation *Product Template* (`6b281bf5bb0a1fd6d9c0ecfb`, `6b281bf0ee32e0febcef3851`); Unit's default from it; MO Operation Type default *Shah Alam: Manufacturing*; Scrap Source Location default WH/Stock | Unit did not fill (the MO default read a lookup); type and locations had to be picked | The Purchase/Invoice lines pattern: template from the product, Unit from the template | New MO: Shah Alam: Manufacturing, WH/Stock, Unit Units; new scrap: Units, WH/Stock |
| F05-1 | POS Configs › Open Session; Sessions › Confirm Opening, Close & Reconcile | Shown in no view | Shown in every view | POS/2026/00044 opened from TEST QA Shop, confirmed (float 125.00), closed and reconciled |
| F05-2 | new workflow *Sessions: the terminal follows its session* `6b282ac3fde3866cd8a4f5cf` | The till's terminal cards did not follow sessions opened or closed from the worksheets | Opening/in progress → Active / Open with the session; Closing Control → Shift Reconciliation; Closed & Posted → Closed, no session | TEST QA Terminal card Closed after POS/2026/00044. The next opening read *Open Session · Deleted*: the MCP had written the card's session as the trigger step's own id; pointed at the trigger's Record ID (also in P4-6's workflow). Then POS/2026/00046: *Open Session POS/2026/00046* while opening and in progress, *Closed* after Close & Reconcile (log p52) |
| F05-3 | new workflows *POS Payment Methods: a cash method is counted as cash* `6b28118dffa867db91cea5b1` and *… a bank or account method is not cash* `6b281192becccd95cfd0b4d6` | *Is Cash Method* was typed by hand (0 by default) | Follows Payment Type, as Odoo's `is_cash_count` | TEST QA Cash Drawer: Cash → 1, Bank → 0 (the step reads "fail" only because its check tripped on the label "(1=Yes, 0=No)") |
| F08-4 | Invoices › Amount Due = (Total − Amount Paid) × (1 − *Is a journal entry*); hidden flag `6b2824a760452c88e5547f51`; workflow *Invoices: a journal entry has nothing due* `6b2825a1becccd95cfd20b6b` | A posted journal entry showed its whole total as due | Entries 0 (Odoo counts only an invoice's receivable/payable lines); 62 entries flagged; the 67 invoices and bills unchanged | read back: every journal entry 0.00, every document Total − Paid |
| F09-1 | Invoices › Bills view: left list on Type (Vendor Bill / Vendor Credit Note / Purchase Receipt), "use the selected item as the new record's default" | + Record in Bills made a Customer Invoice | Pick Vendor Bill in the list, + Record → a Vendor Bill. With "All" picked a new record still starts as Customer Invoice: HAP cannot default a field from the view. Hiding "All" was tried and undone (the view then listed nothing until a type was clicked) | All 27, Vendor Bill 18; new form Type Vendor Bill |
| F09-3 | *Orders: fiscal position from the customer* `6ac342085fa8a0f29654e163` now update-only; copy `6b280f38fde3866cd8a26f23` for a new order with no position | A position picked by hand on a new quotation was replaced on save | Kept; recomputed only when the customer or delivery address changes | S00287: *Exempted person under Schedule C* picked by hand and kept after save (log p51). Its TEST QA Service line has no tax after save (data read): Odoo 19.0 `map_tax` drops a domestic tax when the position's own exempt taxes are all archived, as they are in the tenant. The line's Description is the product name and a line break (F02-4; the product has no Sales Description) |
| F09-4 | Taxes › main view filter Active | Listed archived taxes | Active only; the Archived view lists the rest | "Exempt" only the active EX; "IM S" none; Archived lists 9 |
| F09-5 | new workflow *Invoices: a document made without the form gets the form's defaults* `6b281decffa867db91cf4a66`; *Invoicing - The Accounting Date follows the Invoice Date* takes an empty Status too | An Excel import applies no form defaults: the bill had no Status, so its Accounting Date was never written | Status Draft, Payment Status Not Paid, Number Draft and the other form defaults; the date follows | "TEST QA import 2": Status Draft, Not Paid, Number Draft; Accounting Date 21 Dec for a bill dated 20 Dec entered on 21 Dec, which is Odoo's own rule for bills (`_get_accounting_date`: same year → the later of bill date and today; the p45 check expected 20 Dec); Due Date 19 Jan 2027 (30 Days; the form hides Due Date when Payment Terms are set, the list shows it). Then cancelled; the record log shows Draft → Cancelled (log p52) |
| P4-5 | Stock Moves › Assign, Detailed Operations | Offered on a cancelled move | Assign only on a waiting move with an allocation receipt; Detailed Operations on any but a cancelled one | WH/OUT/00652's cancelled move offers neither |
| P4-6 | new workflow *Stock Moves: a move joins its document's stock reference* `6b28287ebecccd95cfd23454`; 88 references back-filled for 129 moves | Stock References had no records | A move of a sales, manufacturing or POS order joins the reference named after it (made the first time) | — |
| F14 (new) | Invoices › Lines window gained *Malaysian classification code* | A line's code could not be set (Odoo has it as a line column), so a General Public e-invoice (004 on every line) could not be made | After Taxes | INV/2026/00017's two lines set to (004) |
| F14 (new) | new workflow *Invoices: the amounts follow when lines are removed in the form* `6b281f7bfde3866cd8a39fc9` | A line removed in an invoice's form left Untaxed/Tax/Total and the printed tax lines as they were: the line-delete workflows stop at *Get the invoice* ("筛选条件值为空 记录ID") because the row is detached from its invoice before it is deleted. Orders, Purchase Orders and POS Orders sum their lines with roll-ups, so their totals were right. **Corrected 23 Dec: Invoices was not the only one.** The line-delete workflows of Orders, Purchase Orders and Payment Terms stopped at the same step in this run and were left failing; Casimir fixed them on 22 Dec (`WORKFLOW-ERRORS-2026-12.md`) | Re-summed from the invoice's product lines, printed tax lines too (the same code as *Printed tax lines follow the invoice lines*) | RINV/2026/00002: 74.00 → 20.00 after removing the Service line |
| F02-1 | new workflow *Stock: a line added for a product and place that already has one joins it* `6b2834a3e4b29d3f7dc224b8` | A Stock line typed by hand for a product and location that already had a line became a second line; its count was refused ("Another stock balance already has these dimensions") and never applied | The new line is removed and the person who added it gets a notice naming the line to count on, as Odoo merges a new count line into the existing quant (`stock_quant.py` create). A line for a new product and place gets its key, so the count and the stock steps find it. The two stray TEST lines of 19 Dec (BAL/00354, BAL/00355) were deleted | TEST QA Part at WH/Stock added again: one WH/Stock line stays (logs p57, p59; the last run completed with its notice). TEST QA Part at WH/Stock/Shelf 2 (no line there): kept, counted 0 with no duplicate message, then deleted (p54) |
| F03-3 | *Refresh Replenishment*, *Order* and *Inventory Sub - replenish one rule*: 25 location conditions each; the leaf-only refusal removed from their code step | A location with sub-locations (WH/Stock) could not be refreshed or ordered, so no rule in the Shah Alam warehouse worked | On hand counts the location and everything under it; incoming and outgoing count moves into and out of it from outside, not moves between its own shelves (Odoo's `child_of`). The "path starts with" test is the reservation planner's own; no location path is a prefix of an unrelated one. Not done: a rule on a shelf whose stock rule sits on the parent (Odoo walks up to it) still cannot order | KLU/Stock (a leaf): unchanged, On Hand 20 (p55). TEST QA Part at WH/Stock: On Hand 14 = WH/Stock 5 + TEST QA Bin A1 4 + 5 in PACK/00042; Suggested 16 = Max 30 − 14 (p57) |
| F03-5 | new workflow *Reordering Rules: a rule with no route takes its product's route* `6b28367dbecccd95cfd28b33` (on a save that changes Product, Location, Route, Min, Max or Trigger) and sub-process `6b283752becccd95cfd2b1ac` (inner `6b283752becccd95cfd2b569`) | Order on a rule with no Route stopped with no message | A rule saved with no route takes the route of the first stock rule into its location that is one of the product's or its category's routes. If none fits, Replenishment Result says Odoo's "No rule has been found to replenish "<product>" in "<location>". Verify the routes configuration on the product." Divergence: Odoo leaves the route empty, finds the rule when ordering and also tries the warehouse's routes; here the route is written on the rule, and a rule made before its product had a route gets it when the rule is next saved. A first version also called the sub-process inside Order and the scheduler's per-rule flow (04:3x–05:17): when the rule already had a route the sub-process ended on a "not found → stop" step, which failed Order itself. Taken out at 05:17 and both flows republished; Order's run history shows only this run's TEST rule ordered in that window, and the scheduler last ran on 2 Dec | New rule TEST QA Part at WH/Stock with no route: the message on save and after Order (p57). TEST QA Part given its Buy route (Products › Inventory › Routes) and TEST QA Vendor (its vendor list): the rule took Route Buy and Vendor TEST QA Vendor, and Order made RFQ P00028 for 16 (Max 30 − forecast 14): "Buy: the quantity to order was put on a request for quotation for the vendor" (logs p65, p70) |
| F14 (POS) | POS Orders rule *A posted or cancelled order is fixed* no longer locks Customer | A buyer who asked for an invoice after the till closed could not get one: the posted order's Customer was locked, and Invoice said "A customer is required on the order to create an invoice" | Customer can be set until the order has an invoice (Odoo: `readonly="account_move"`); *An invoiced order keeps its customer, cashier and payments* still locks it then | POS/2026/12/00263 got TEST QA Customer; Invoice then stopped with Odoo's own MyInvois rule "You must set the identification information on the commercial partner" (`l10n_my_edi_pos`): TEST QA Customer has no TIN or ID number, as a buyer must give them for an e-invoice. Not invoiced (p59) |
| F20-1 (new) | new workflow *Reordering Rules: a rule with no vendor takes its product's first vendor* `6b284778fde3866cd8a61788` | Order's Buy path asked for a Vendor on the reordering rule, while Odoo takes the product's vendor from its vendor list when the rule names none | A rule saved with no Vendor takes the first line of its product's vendor list (by Sequence, then Unit Price). Divergence: Odoo picks the seller when ordering; here it is written on the rule | Min 20 → 21 on the TEST QA Part WH/Stock rule: Vendor TEST QA Vendor; Order → RFQ P00028 (p70) |
| F03-3 (rest) | Reordering Rules: hidden *Supply Location* `6b2875973c113f17705e6681` and *Supply Check* `6b287599ee32e0febcef396c`; Stock Rules: hidden *Destination Path* `6b2876ad60452c88e554814e`; new workflows *Reordering Rules: a rule finds the location its stock rule supplies* `6b2875b4ffa867db91d3415e` and *Stock Rules: a change has the reordering rules look for their stock rule again* `6b2876f8ffa867db91d356d0`. *Inventory Reordering: Order*: the stock rule is searched at the Supply Location; the move's Destination and Final Location are the rule's own location; new step *supply_dest native relation* `6b2888c4e4b29d3f7dc75c14`. *Inventory Sub - Purchase line to Stock Move*: five new steps (*The line's reordering rule* … *The move's destination*). A detailed line's *To* is its move's destination in *Inventory Sub - plan reservation lines* (2 steps), *… plan one reservation line*, *Inventory - prepare move lines* and *Generate Serials* | A rule on a shelf whose only stock rule sits on the location above it said "Order needs exactly one matching Stock Rule"; and every detailed line took the transfer's destination, so goods for a shelf would be booked on its parent | Odoo's `_get_rule` walks up the parents; the shelf rule orders through WH/Stock's Buy rule (or WH/Output's pull). The purchase line keeps its reordering rule, and its receipt move ends on the shelf when the shelf lies under the receipt's destination (Odoo 19 `location_final_id`, stock_move.py:246); a detailed line goes where its move goes (`_prepare_move_line_vals`). In all 528 transfers the move and the transfer had the same destination before, so nothing else moved. Not done: the scheduler copy *Inventory Sub - replenish one rule* (not called since 2 Dec: the daily run calls Order) | REO/00012 (TEST QA Widget, WH/Stock/Shelf 1, Buy): Order → P00029 line × 20 → Confirm → WH/IN/00657, move and detailed line to WH/Stock/Shelf 1; Refresh: Forecast 20, To Order 0; Validate → On Hand 20 on the shelf, Stock line 20 (p78, p81). Internal pull: REO/00015 (TEST QA Widget, WH/Output/TEST QA Bay, Stock Replenishment, whose only stock rule ends on WH/Output): Order → QAR07INT00659, WH/Input → WH/Output, its move to the bay; Refresh: Forecast 5, To Order 0 (p85) |
| F21-1 (new) | *Inventory - reserve after confirmation* › *Open Transfer Only*: a third path, with no steps, for an open transfer whose operation type reserves later | The sub-process stopped on an unmatched branch (未通过分支) when the operation type reserves manually or before a date not yet reached, and that failed the step that called it: Order's internal pull ended *failed* after making QAR07INT00658 (子流程未全部执行成功) | Ends normally; Odoo's `reservation_method` manual / by_date does not reserve at confirmation | REO/00015 Order → QAR07INT00659, run ok, "Supply transfer created and confirmed …" (p85) |
| F16-1 (new) | Leads › *Stage* shown and editable on the form (was hidden and read-only); rule *Stage is fixed on a lost opportunity* `6b2893bf3c113f17705e6c22` | Only the four stage buttons could move a lead, so a stage a sales manager adds (TEST QA Negotiation) could never be used — not on the form, not by dragging a card on the board (a read-only field cannot be dragged; p77, p84) | Any stage from the form, as Odoo's clickable status bar; read-only once lost (`crm_lead_views.xml:18`: lost or archived; here an opportunity is archived by Lost). *A won stage wins the opportunity; leaving it reopens it* keeps Status in step | see F16 below |
| P4-2 | no change needed | A receipt typed by hand stayed at quantity 0 | No longer reproduces: *Add a Product* now opens the new-operation form (changed since 19 Dec, not by this run), and Mark as To Do gives Ready with Quantity = Demand, as Odoo. A detailed line typed by hand with quantity 0 before Mark as To Do still stays at 0 (Odoo would add the demand to it) | WH/IN/00655: 3 TEST QA Part from TEST QA Vendor, Ready with Quantity 3, Validate → Done (p53) |
| P4-3 | Product Categories › *Costing Method* gained *Average Cost (AVCO)* (version-pinned save, version 39 → 40; backup `product_categories_controls_pre_avco_…`); new workflow *Invoicing - A receipt updates the average cost* `6b28b7d2fde3866cd8b3fef2` (Stock Moves: an incoming move with a purchase price, valued for the first time, in a category at AVCO) | Costing Method offered *Standard Price* only, so no category could be costed at an average (W051, 20 Dec) | A receipt keeps its purchase price as its value (price × its own quantity); the product's cost becomes (stock before × old cost + the receipt's value) ÷ stock after, or the receipt's own price when there was none (Odoo 19 `_update_standard_price`); Cost and the hidden Logged Cost are written together, so no revaluation line; goods leaving are valued at that cost by the valuation workflow, as before | TEST QA Spare parts → AVCO; new TEST QA Avco Bolt (cost 0.00): P00031, 10 at 10.00 → WH/IN/00661 → cost 10.00; P00032, 10 at 20.00 → WH/IN/00662 → cost 15.00; the two moves 100.00 and 200.00; no Valuation Adjustments line; S00288 × 5 → WH/OUT/00663 at 15.00 (−75.00); cost still 15.00 (p99) |
| F03-3c (new) | *Inventory Sub - Purchase line to Stock Move*: the two reordering-rule lookups ignore an empty value; *Where the move goes* takes the rule's shelf only for the line's own rule (backup `receipt_sub_steps_pre_f03_3c_…`) | From 09:10 (F03-3 rest), a purchase line typed by hand, with no reordering rule, got no receipt move (筛选条件值为空 记录ID): P00030's receipt WH/IN/00660 had no line | A hand-typed line is received on the receipt's destination again. Its check for a rule's line passed the code test but not a real run — see F03-3d | P00031 and P00032, typed by hand → WH/IN/00661 and WH/IN/00662 Ready with their moves → Validate → Done (p99) |
| F03-3d (new) | *Inventory Sub - Purchase line to Stock Move*: new search step *Does the line name a rule?* (Purchase Order Lines: this line, its Reordering Rule not empty; carry on when there is none); *Where the move goes* uses the rule's shelf only when that step found the line (backup `receipt_sub_pre_f03_3d_…`) | From 14:03 (F03-3c) to 15:11 a line made by a shelf's reordering rule was received on WH/Stock: F03-3c compared the line's Reordering Rule, read in a code step, with the rule a search found, and in a real run they never matched (P00033 → WH/IN/00664) | A rule's line goes to the rule's shelf again; a hand-typed line to the receipt's destination | REO/00012 at Min 25 / Max 30 → Refresh (To Order 10) → Order → P00034 → Confirm → WH/IN/00665's move Vendors → WH/Stock/Shelf 1 → Validate → On Hand 30 on the shelf; Min/Max back to 10/20 (p100) |

### Tests run in Phase 8

| Flow | What was done | Result |
|---|---|---|
| F14 Sales to cash | S00285 → WH/OUT/00653 → INV/2026/00017 to *TEST QA Walk-in Buyer* (General Public: TIN EI00000000010, BRN NA), paid; e-invoice Valid on MyInvois Pre-Production; the part came back: return WH/IN/00654 Done; credit note RINV/2026/00002 (20.00) Valid on MyInvois and refunded (PBNK1/2026/00020) | Pass. LHDN first refused the buyer's dummy MyKad (ERR202): test data, corrected to Odoo's General Public form; the app's own check then refused 022 lines (General Public needs 004) — Odoo's rule |
| F15 MyInvois | Month-end: INV/2026/00018 (General Public, not sent alone) → Journals › Sales › *Consolidate Invoices* → CINV/2026/00002 → Submit To MyInvois → Valid (MyInvois ID ZD74YSCFDB0QV19TN3XXEAAM10, 03:30) → Update Submission Status → Cancel Submission | Pass: Cancelled on MyInvois with the reason given; INV/2026/00018 is Cancelled with it (data read), as in Odoo (`_myinvois_set_state` cancels the invoices of a cancelled document) |
| F16 Send and remind | S00286: *Send* → Quotation Sent; *Share for Signature* → a signing link; INV/2026/00017 *Send*; all to tqa.buyer@example.com | Pass. No *Generate a Payment Link* action exists in the app. Lead Rotting Alert: TEST QA Negotiation got Days to rot 1, but a lead cannot be moved into that folded stage from the form (no stage button), and the alert waits a day — not run |
| F17 Lock dates | Sales Lock Date 19 Dec: a sale dated 18 Dec gets Odoo's notice "will be accounted on 21/12/2026 upon posting"; the lock lifted. Hard Lock Date 30 Jun 2025 (before any entry): moving it back to 31 May was put back to 30 Jun | Pass: moving the hard lock date back and clearing it were both refused (it stayed 30 Jun 2025), as in Odoo. The p48 check on the draft expected the accounting date moved already; Odoo moves it when the entry is posted. Opening balance: TEST QA Opening Cash (199901) Opening Debit 100 → the company's opening entry MISC/2025/00001 (Draft, 31 Dec 2025, Miscellaneous Operations) held "Opening balance" Dr 100 and 999999 Undistributed Profits/Losses "Automatic Balancing Line" Cr 100, as in Odoo; set back to 0 afterwards (p58, p62). Stock closing: Accounting Reports › Inventory Valuation as of 21 Dec › Generate Entries → a Draft entry "Stock Closing as of 21/12/2026" in the Inventory Valuation journal, Dr 260400 Stock Valuation Account / Cr 611100 Stock Variation 21,620.00, "Closing: Stock Variation Global for company [NOCOLY SDN. BHD.]" as in Odoo; withdrawn (cancelled) after reading (p69, p71) |
| F18 Not reached before | Leads: an open opportunity shows Lost Reason (rule: open or lost) and Similar Leads (it has two); a Won one shows neither. Purchase Orders: an RFQ hides Received/Billed. TEST QA Monthly accrual: the "Twice a month" milestone added by mistake was deleted | Pass. Activities (p73, on the TEST QA activity, not saved): a Meeting type shows Meeting Start/End, All Day, Location, Duration and the video link and hides Due Date and Status; All Day hides Duration. The P00025 columns check failed only on truncated text |
| F19 What was still open | P4-2 receipt typed by hand; F02-1 a duplicate stock line; F03-3 a rule at WH/Stock (with shelves); F03-5 a rule with no route | Pass (see *Fixed in Phase 8*). Logs p53–p57, p59 |
| F20 Plan items not reached | POS/2026/12/00263 → invoice for TEST QA Customer; opening balance on TEST QA Opening Cash; Inventory Valuation → stock closing entry; TEST QA Part's Buy route and vendor → Order | Opening balance and stock closing as Odoo (F17 row). POS invoice stopped by Odoo's own MyInvois rule (the buyer has no TIN or ID number). Order → RFQ P00028. Logs p58–p71 |
| F15 MyInvois (rest) | POS: Journals › Point of Sale › *Consolidate Orders* for 20 Dec → CINV/2026/00003 (TEST QA Shop's three orders, the refund netted: 250 − 150) → Submit To MyInvois → Valid (778KBZWV6TY6X7GFGBMQABAM10, 11:36) → Update Submission Status → Cancel Submission. Self-billed: TEST QA Overseas Supplier (Singapore; TIN EI00000000030, LHDN's for a foreign supplier; ID Type BRN, ID Number NA; State Central Singapore; Ind. Classification 00000) — bill BILL/2026/00018, TEST QA Hotel 500.00, line code (035) Self-billed - Importation of services, tax 0% NA → Confirm → Send To MyInvois → Cancel Submission | Pass. The consolidated document Cancelled and the orders free again (p76, p88). The self-billed bill Valid on MyInvois Pre-Production as type 11 Self-billed Invoice (C052ZJXNMAVZC023WXARCBAM10, 12:11), then cancelled as a trial; the bill Cancelled with it (data read), as in Odoo. It was refused twice first, each time by Odoo's own check: the supplier's ID type, number and state and the line's classification code (p80), then the line's tax — Odoo asks for a 0% tax of type Not Applicable, which fits a hotel stay abroad (p92). Each was set as a business would and sent again (p89, p92–p94) |
| F21 Close what was still open | Shelf: REO/00012 (TEST QA Widget, WH/Stock/Shelf 1, route Buy) › Order → P00029 × 20 → Confirm → WH/IN/00657 → Validate; Refresh. Bay: new location WH/Output/TEST QA Bay and REO/00015 (route Stock Replenishment, Min 2, Max 5) › Order → QAR07INT00659; Refresh; the transfer cancelled after reading (nothing waits in WH/Input) | Pass: On Hand 20 on WH/Stock/Shelf 1 and its Stock line 20; Forecast 20, To Order 0 (p78, p81). The bay: an internal transfer WH/Input → WH/Output whose move ends on the bay; Forecast 5, To Order 0 (p85, 9 of 9). The first runs failed on three app errors, each fixed and run again: the rule could not find its parent's stock rule, the shelf's goods were booked on WH/Stock, and Order failed after making QAR07INT00658 (F03-3 (rest), F21-1) |
| F16 Send and remind (rest) | TEST QA Opportunity - rotting check › Stage on the form → TEST QA Negotiation (Days to rot 1); Save. A lost TEST opportunity: Stage read-only | Pass 3 of 3 (p87): moved at 11:39:17; the stage is on the form and the board. The first try found Stage greyed on an open lead: the new rule's *Active is off* condition matched open leads; rule rewritten to Status = Lost and run again. **22 Dec (p115): the alert fired at 11:39:17**, one day after the move: its run waited the stage's 1 day, read the opportunity again, passed *Still in the Same Open Stage?* and sent its in-app notice, read in the message centre — "The opportunity 'TEST QA Opportunity - rotting check' has remained in the 'TEST QA Negotiation' stage for at least 1 day(s)." The opportunity was still in that stage (opened from All Opportunities; the first try's click on its board card missed, a script slip) |
| F14 Sales to cash (rest) | POS/2026/12/00263 (TEST QA Widget, 100.00): the buyer, TEST QA Overseas Customer (a Singapore company), gave its details — address, State Central Singapore, TIN EI00000000020, BRN NA, phone +65 6000 0001; TEST QA Widget got classification (022) and Sales Taxes 0% NA → *Invoice* → INV/2026/00019 → Send To MyInvois | Pass (p95, p97): refused twice by Odoo's own checks (no tax on the line; the buyer's phone missing), each set as a business would; then Valid on MyInvois Pre-Production |
| F18 Not reached before (rest) | P00025 (confirmed): its Order Lines scrolled sideways | Pass (p98): 13 columns, the last two Received Qty (2.00, 5.00) and Billed Qty (0.00, 0.00). The list draws only the columns that fit, so p49, p95 and p97 had read only the first six or seven |
| W051 Average Cost (AVCO) | TEST QA Spare parts set to Average Cost (AVCO); a new product bought twice at two prices, then sold and delivered — see *Fixed in Phase 8* › P4-3 | Pass (p99), after F03-3c was found and fixed on the way |
| F21 Close what was still open (rest) | After F03-3c, a purchase made by the shelf's reordering rule again: REO/00012 at Min 25 / Max 30 → Refresh → Order → Confirm → receipt → Validate; then Min/Max back to 10/20 | Pass (p100), after F03-3d was found (P00033's receipt went to WH/Stock) and fixed: P00034 → WH/IN/00665 → WH/Stock/Shelf 1 |
| F04 Inventory on its own (rest) | An internal transfer in the main warehouse: Transfer › new, Shah Alam: Internal Transfers, WH/Stock → WH/Stock/Shelf 1 → Add a Product: TEST QA Widget, 10 → Mark as To Do (Ready, 10 reserved on WH/Stock) → Validate | Pass (p101): WH/INT/00666 Done; Stock: Shelf 1 30 → 40, WH/Stock 29 → 19 |

### Closed on 21 Dec 2026 (was Still open)

| Id | How it was closed |
|---|---|
| F03-3 (rest) | Fixed: a rule on a shelf finds the stock rule of the location above it (*Supply Location*), orders through it, and the goods are booked on the shelf (see *Fixed in Phase 8* › F03-3 (rest)). Run in the browser: REO/00012 → P00029 → WH/IN/00657 → On Hand 20 on WH/Stock/Shelf 1 (p78, p81); REO/00015 → QAR07INT00659 to the bay (p85) |
| P4-3 | Built and tested later the same day: Product Categories offer *Average Cost (AVCO)*; a receipt keeps its purchase price as its value and the product's cost becomes the average of the stock on hand (see *Fixed in Phase 8* › P4-3; p99). FIFO and Perpetual valuation stay not built: a remaining quantity on every receipt and a journal entry for every move — a new module. Reasons in `DECISIONS.md` |
| F07-1 | Kept on purpose: *Type of Operation* is read by 365 workflow steps in Inventory, and a new kind (Manufacturing, Repair) would fall through every one of them. The MO and the repair run correctly on Internal Transfer-kind types. In `DECISIONS.md` |
| F16 | Fixed and run: Leads › *Stage* is shown and editable (F16-1). TEST QA Opportunity - rotting check moved into TEST QA Negotiation (Days to rot 1) from its form at 11:39 on 21 Dec (p87, 3 of 3 pass). The Lead Rotting Alert waits one day in the stage: on 22 Dec at 11:39:17 it found the opportunity still there and sent its in-app notice, read in the message centre (p115). Closed |

### Kept as they are (the app's choice, safer than Odoo)

- On an *Invalid* e-invoice Odoo cancels the invoice and unreconciles its payments; the app refuses when the invoice is
  paid and says to cancel the payments first.

### Found while building Phase 8 (for the next builder)

- The Nocoly MCP stored a trigger filter's OR as AND, and chained several nodes given different paths of one branch in
  one batch into the first path (three times). Create one path node per call with `prevNode` = the path id, and
  re-save a start node's `operateCondition` as separate groups.
- A relation compared with "the trigger record" was stored with no field (the run stops: 筛选条件值为空); point it at
  the trigger's `rowid`.
- A workflow's run history is readable: `session.workflow_call('instance/getHistoryList', {processId, pageIndex,
  pageSize}, method='GET')` — each run's status and the step it stopped at.
- hap-cli refuses `record update --no-workflow`.
- An Excel import shows an *Import Confirm* box after *Start Import*; without confirming, nothing is imported.
- **Relation fields in workflow conditions use their own codes: 31 is not empty, 32 is empty** (7/8 are for text and
  numbers). A code a field does not offer is stored without complaint and never matches (hap-cli
  `workflow_node_dsl.py`); a hand-patched trigger with 7 on two relations never fired.
- **A code step or a notice cannot read a relation field directly** (the run stops with 他表字段配置异常 null): fetch the
  linked record first (a type-6 step with action 20, fields = the relation, as Inventory's own steps do) and pass its
  `rowid`, or a text or formula field of it.
- **Comparing a relation with another record's relation field matches every record**; compare `rowid` with a relation,
  or a relation with a fetched record's `rowid` (27-manufacturing.md). To test "is this route one of the product's
  routes", fetch the route, then query the product with Routes = the route's `rowid`.
- **The MCP will not attach an already-published sub-process to another workflow** (内部流程不是草稿). Add a type-16 step
  with hap-cli `flowNode/add` after the step it should follow, then save it with `subProcessId` and `selectNodeId`;
  `flowNode/add` inserts between that step and its next one.
- **Workflow text conditions: 5 is "starts with", 44 is "does not start with".**
- **A called sub-process must end normally on every path**: a "not found → stop" step inside it fails the step that
  called it (子流程未全部执行成功), and with it the caller's run. Branch on "found" instead of stopping.
- **A copied workflow keeps its steps' ids**: the scheduler's *Inventory Sub - replenish one rule* has Automate's start
  step id; scripts must take the start id from each flow, not assume one.
- **An OR in a search step's filter is one block per group** (`[{spliceType: 2, conditions: [[A, B]]}, {…}]`); one block
  holding several groups with `spliceType` 2 ORs the conditions inside each group too, and matched every stock rule
  (BUILDING.md › Workflows). No other such filter is in the app.
- **A search ignores a lookup whose values are not stored** (a lookup added to a worksheet is empty on its old rows); search
  on a text field a workflow keeps instead.
- **A code step's outputs exist only after a code test** (hap-cli `flow_node.test_code`); a code input sent with its
  `nodeId` set is stored empty. **A code input that names a relation gets its display text** ("WH/Output"), not its id:
  compare ids only from a fetched record's `rowid` (Order's `dest`, fixed with *supply_dest native relation*).
- **A sub-process that stops on an unmatched branch (未通过分支) fails its caller like a stop step does**: every branch
  inside a called sub-process needs a path for each case (*Inventory - reserve after confirmation*, 21 Dec).
- **A browser script that runs past 10 minutes in the foreground is moved to the background and loses its browser**;
  start long runs in the background. The purchase order's *Receipts* list loads after the form; read it again.
  *Stock Move Lines* search does not match a transfer's reference; search by product.

## Round 2 (21 Dec 2026) — the user's seven asks

The user, 21 Dec 2026: "FIFO 和 Perpetual 库存估值 继续测试 / F07-1 继续测试 / 测试数据 不需要删 / 新模块的角色权限添加
然后全部把我添加成成员 / 11个看起来没在用的工作流 如果真的没用就删 / 其他设计选择有什么？让我知道 / 以前没建的功能 全部建好它".
The plan (A roles and clean-up, B valuation, C F07-1, D six features, E design choices) was approved with every design
choice as recommended, except choice 15 (the Leads ticket): drafted, not sent. Browser checks are logged in the *EMS
test plan* page as before; logs p102 onwards.

### A and E — done 21 Dec, 17:20–18:45 app time

| Item | Done | Proof |
|---|---|---|
| Test data | Kept; every *TEST records to delete* list in the close-out files now says so | — |
| The 11 workflows that looked unused (`WORKFLOW-CLEANUP-2026-12.md` rows 20–30) | Rows 20–27 (Casimir's *TEST Check …*) had been deleted by Casimir on 18 Dec, 21:01–21:02. Rows 28 *Inventory Sub - replenish one rule* and 29 *Inventory - Automatic Putaway* deleted after a live check (no step calls them, no button, a sub-process cannot run uncalled), backed up whole first. Row 30 kept | 601 → **599 workflows** (595 published, 4 closed), recounted live |
| Roles (`worksheets/40-module-roles.md`, `build/roles_modules.py`) | 13 new roles, one per Odoo group of Purchase, Manufacturing, Maintenance, Project, Timesheets and Expenses; 7 extended (Inventory User and Administrator: Repair; the four accounting roles: bank statements, analytic accounting, purchase orders, expenses; Employee: own expenses, maintenance requests, timesheets). The user is a member of all 20 | `roles_modules.py check`: all 20 as specified; a second run writes nothing. Browser: *Select Role* preview of all 20 (R20–R32 new; R05–R08, R13, R14, R16 extended) — **all pass** (log p102) |
| E#1 | Analytic Accounting moved right after Invoicing in the menu | browser F22 |
| E#2 | Odoo's shipped maintenance team *Internal Maintenance* made (no members) | browser F22 |
| E#5 | Employees › *Expense Approver* on its own row under Manager and Coach (the 38 controls below moved down one row); Bank Reconciliation Lines › *Matching Number* under Journal Item; Bank Transactions › *Has Matches* beside Is Reconciled (Is Reconciled and Residual Amount narrowed from 3 to 2) and the lines list after them — HAP shows a related-records list as a tab under the form. Products › *Expenses* was already beside Purchase | each a version-pinned save, every other control proved unchanged; browser F22 |
| E#9 | Rule *Amount, partner and journal are fixed once reconciled* on Bank Transactions (read-only while Is Reconciled or Has Matches) | browser F22: on TEST R1 (reconciled) the three take no input; on TEST R8a (open) all three do |
| E#10 | Bank Reconciliation Lines' pickers: Document lists posted documents whose Payment Status is Not Paid or Partially Paid; Payment lists posted payments (Paid, Reconciled) | browser F22: "BILL/2026/0000" offers BILL/2026/00003, 00008 and RBILL/2026/00002 only; "BILL/2026/0001" offers none; "PBNK1/2026/0001" offers the posted ones, not 00014 (cancelled) or 00018 (rejected) |
| E#14 | Hidden, unused *ZZ obsolete – Account key* (Bank Reconciliation Lines) and *Date day* (Bank Transactions) deleted — only copies of the field list in step pickers named them | version-pinned saves, the other controls unchanged; the three workflows that listed *Date day* validate clean; both sit in the field recycle bin |
| E#15 | The Leads note and ticket re-drafted in `CLOSE-OUT-CRM-2026-12.md` — **held, not sent**. New: the web app lists all 25 leads (共25條); grouped listings work; every flat listing (API, MCP, CLI) answers 0 | browser F22; the browser's own request replayed from the API session |
| E#16 | The valuation workflow's trigger no longer watches the deleted field `6b1792347b41a95eb7211646`; published | publish clean (no error node, no warning) |
| E#6, 7, 11, 13 | Kept as recommended (`DECISIONS.md`) | — |
| E#4 | Waits for the real bank accounts' details (bank, last four digits, opening balance) — none invented | — |

**First-run failures, resolved.** R21 (Purchase Administrator) could not find *Price Rules* in its menu: the app hides
that worksheet from every non-administrator's navigation (status 2); the role opens it from Pricelists and may add —
as designed. R13 (Inventory User) read an Add button on Manufacturing Orders: a stale button from the page before; the
role stores no create right and the rerun with a header-only check passed. F22's first run (log p103) failed four
checks that were the script's (the menu read worksheet names as sections; Escape closed the record before Partner and
Journal were tried; the Leads view's counter reads 共25條, not 共25行) and one that was not: the Document picker's first
filter (Payment Status none of Paid, Reversed) also offered posted journal entries, which have no payment status —
narrowed to Not Paid or Partially Paid, and the rerun (log p104) passed all 11 checks.

**Found while doing it.** *Select Role* also changes what the **API** may do: a workflow publish made while a role
preview ran was refused (您无权操作此工作流) — make no API change during a preview. A read-only role cell needs
read-only views (HAP raises 0 to 20 otherwise). The account's UI is in Traditional Chinese, so the scripts read both
languages (選擇角色, 共N行, 共N條).

### B — FIFO and Perpetual valuation, E#3, E#8, E#12 — 21 Dec (browser logs from 19:03)

Built and fixed as `worksheets/41-fifo-perpetual.md` says. Browser results:

| Flow | Log | Result |
|---|---|---|
| F23 FIFO — TEST QA FIFO Bolt: P00035 10 @ 10.00 (WH/IN/00667, value 100.00, cost 10.00), P00036 10 @ 20.00 (WH/IN/00668, 200.00, cost 15.00), no revaluation line; S00289 15 delivered (WH/OUT/00669: −200.00, unit 13.33, cost 20.00); S00290 2 more (WH/OUT/00670: −40.00, cost 20.00) | p105 | **Pass** — two fixes on the way (41 §1): the valued-moves search took every product's moves; the FIFO path kept the average-cost condition. Both moves were valued again and rechecked |
| F24 Perpetual — Inventory adjustment's Stock Valuation Account 611100; TEST QA Perpetual Parts (AVCO, Perpetual), TEST QA Perpetual Bolt; P00037 10 @ 12.00 → WH/IN/00671 → BILL/2026/00019 with its line on 260400; S00291 4 → WH/OUT/00673 → INV/2026/00020 → cost entry STJ/2026/00002 (48.00); Reset to Draft → STJ/2026/00002 Cancelled and unlinked; posted again → STJ/2026/00003; count 5 of 6 → STJ/2026/00005, 611100 Dr 12.00 / 260400 Cr 12.00 | p106 | **Pass** after four fixes (41 §2: P2 not on *Confirm one document*'s trigger list; two code steps given Relations; P3's steps in the wrong branch path). The location's account was first not found by its picker search, then picked by pattern |
| E#3 — purchase taxes | — | **Kept**: the app's purchase taxes are Odoo's Malaysian chart exactly (ordinary SST on purchases adds to the cost; IM S, IM Others S, 5%/10% G D book to 470200 SST Control Account) |
| F25 E#8 + E#12 — INV/2026/00020 (120.00) paid by a bank transaction matched in Bank Reconciliation | p107 | **Pass** — the transaction *TEST QA payment of INV/2026/00020* (+120.00, entry BNK1/2026/00020), a reconciliation line naming the invoice, Validate → Residual 0.00; the invoice Paid, Last Payment Date 2026-12-21, Amount Due 0.00 |

### C — F07-1, Manufacturing and Repair kinds — 21 Dec (browser log 20:34–21:26)

Operation Types › Type of Operation gained *Manufacturing* and *Repair* (one version-pinned save); the manufacturing
order's and the repair's Operation Type pickers list only their kind; Teh Li Wei's push-rule map knows the two codes
(`DECISIONS.md`). The scan of every step that reads the kind (1,063 steps, 141 workflows) found none that picks out
Internal Transfer, so the new kinds take its paths.

| Flow | Log | Result |
|---|---|---|
| F26 — *Shah Alam: Manufacturing*, *TEST MRP 27 - Shah Alam: Manufacturing* → Manufacturing; *Shah Alam: Repairs* → Repair; the MO picker offers only the two Manufacturing types, the repair's only Shah Alam: Repairs; WH/MO/00010 (TEST QA Kit × 1) Confirm, Check availability, Produce All → Done, transfers WH/MFG/00674–00675 Done; WH/RO/00007 (TEST QA Part added) Confirm, Start, End → Repaired, part moved to Production; WH/INT/00672 internal transfer Ready → Done as before | p108 | **Pass** — the first picker reads and the transfers' kind failed in the script (it read a hidden lookup); rechecked through the operation type |

### D — the six features — 21 Dec (browser logs from 20:48)

Built as `worksheets/42-round2-features.md` says.

| Flow | Log | Result |
|---|---|---|
| F27 D3 recurring maintenance | p109 | **Pass** (first-run failures were the script's: the list shows the Request Date) |
| F28 D4 project stages and milestones | p110 | **Pass** after three fixes (the scripts' worksheet map; a Reached quick filter hid milestones — removed; the Reached workflow's clear step sat on the wrong path — moved) |
| F29 D1 kits — S00292 (2 TEST QA Bolt Kit) → WH/OUT/00677 with component moves only, Done; INV/2026/00021; STJ/2026/00004 70.00; a plain sale S00293 unchanged | p111 | **Pass** (the BoM's sub-form button reads 提交, not Submit) |
| F30 D2 repair Remove / Recycle — WH/RO/00008 → WH/REP/00678 (Add), WH/REP/00679 (Remove, → Scrap), WH/REP/00680 (Recycle, → WH/Stock) | p112 | **Pass** (the parts' new-line form kept Add — set on each part; the stock check first read the Shelf 1 row — rechecked) |
| F31 D6 analytic distribution — BILL/2026/00020 324.00, 60/40 → −180.00 / −120.00; reset → gone; posted → back | p113 | **Pass** after a fix: a typed bill line had no Label (the lines' title), so the line picker showed 未命名; *Invoice Lines: a product line is named after its product* now names it, as Odoo does. The first bill (270.00) stays a draft |
| F32 D5 work orders and backorder — TEST QA Kit × 10: work order 250 min, Start/Pause/Done (time counted), Quantity Producing 6 › Produce → done for 6, backorder for 4 with its own work order, backorder Produce All → its work order closes | p114 | **Pass on the third order.** WH/MO/00011 (21 Dec 23:15) and WH/MO/00013 (22 Dec 00:16) each consumed all 20 parts for 6 kits: the share made went to the component sub-process as a number parameter that the run did not apply (first thought: its decimals). The sub-process now reads its order's quantities. Each time the 8 unused parts were counted back (Bin A1 3 → 11) and the backorder (WH/MO/00012, WH/MO/00014) was made in full — after a second fix: the order's Check availability skipped a partly reserved transfer (it reads Ready) and now runs Inventory's own Check Availability. Then P00039 (20 parts, WH/IN/00695) and **WH/MO/00015**: parts 12 Done, kits 6 Done, backorder **WH/MO/00016** 4 with 8 parts reserved, made in full; kits 23 → 33, parts 23 → 3 |

**Found while building round 2.**
- Casimir's *Confirm one document* starts only the workflows on its trigger list (config `triggerType` 1); a new
  workflow on Invoices that must follow posting has to be added there.
- The MCP's batch branch fault struck again: the second path's steps land at the end of the first path (P3). Build a
  branch's other paths one batch each, with `prevNode` = the path, and walk the tree after.
- The MCP cannot name an existing published workflow as a sub-process (内部流程不是草稿，不能追加节点): add that step with
  hap-cli (`flow_node.add_node` type 16, then `save_node` with `subProcessId`), as Produce All calls Validate.
  That refused batch still made the new sub-process it declared (closed, called by nothing): renamed *ZZ obsolete – …
  (failed MCP batch 21 Dec)* `6b2939e9f628c04aa3173968`, not deleted. After a refused batch, list the workflows.
- `hap workflow node add --type 1 --place withdraw` cut every step below the new branch off the flow. The draft was
  thrown away with `hap workflow rollback <id>` (no version), after checking node by node that it held no one else's
  change. Use `--place left` (the steps go into the first path) or put the branch at the end.
- The manufacturing order's *Work Orders* table sits in a tab at the foot of the form and shows Work Order, Status and
  Sequence only; read a work order's times on the work order itself.
- A Date field takes a value only by clicking its day cell; the forms show dates as 2026年12月31日.
- A number passed from a compute step to a sub-process parameter (流程参数) did not reach the sub-process's compute step:
  the demand was written back unchanged, with the parameter at no decimals and again at six (`save_process_config` with
  `isSaveVariables` does store the decimals; `hap workflow variables` is not offered on Nocoly). Read record fields inside
  the sub-process instead (here: its order's Quantity Producing and Quantity To Produce).
- A check that looks for a quantity with `\b12\b` also matches the date 2026-12-21: read the quantity cell itself.
- A transfer with part of its stock reserved reads **Ready** (Odoo's *as soon as possible* picking), so a flow that
  re-reserves only Waiting transfers misses it; MO Readiness Ready does not mean every component is reserved.

## After the run — the ten workflows fixed on 23 Dec, tested again in the browser (21:44–22:41)

The user asked for the ten open workflows under his account to be fixed ("修好我名下 10 个"; what was changed:
`WORKFLOW-ERRORS-2026-12.md`). Each was tested with the case that had failed and with an ordinary one, and this time the
run history was read after every step, and once more for all ten at 22:48: no failed or stopped run.

| Workflow | The case that failed | The ordinary case |
|---|---|---|
| Inventory - A cancelled purchase order cancels its open receipts | P00137, only a heading: ends at once. It used to wait for ever | P00136, a product and a heading: receipt WH/IN/01526 Cancelled in a second |
| Purchase Orders: Billing Status (one order) (fixed by Casimir) | P00138, P00139 deleted after confirming: done | Every order of the evening, 58 runs |
| Manufacturing Orders: confirmed, its operations become work orders, and its sub-process | WH/MO/00076 deleted right after Confirm: both done | WH/MO/00074 gets its work order |
| Departments: a new manager takes over the department's employees | TEST QA Gone Department deleted after 4 seconds; the old manager's employee record deleted | TEST QA Workshop: manager changed, then cleared; the employees follow |
| Invoices: the amounts follow when lines are removed in the form | Last line removed and the draft deleted at once: done | 424.00 to 324.00; the taxed line removed: Tax 0, no printed tax line left |
| Analytic Lines: a timesheet's employee from its user | Hours of a user without an employee: saved, and the person is told | Employee and Amount filled; filled later too, when the user is corrected or the project is chosen later. A plain analytic item is left alone and can be edited |
| Analytic Lines: a timesheet takes its task's project … | TEST QA Short Project deleted with two hours on it: done | Hours on a task take its project |
| Invoicing - A perpetual stock move … books its value | TEST QA Short-lived Bolt received (WH/IN/01530) and deleted during the minute's wait: done | TEST QA Perpetual Bolt counted 5 to 4: STJ/2026/00019, 12.00, posted |
| Time Off: a new request is counted, checked and routed | TEST QA Leaver deleted with an open request: done | Request counted, approver asked; a request without an allocation is refused and nobody is asked |

Not tried live: the second receiver of the new notice (it would have written to a colleague), and a request deleted while
one of the two workflows it calls waits in the queue (theirs to change).

## After the run — eleven business rules built and tested on 23 Dec (23:29–23:56)

The user chose eleven of the 69 proposed rules ("建这 11 条"). Each was built, then tested in the browser with a case it must
refuse and one it must let through; the table is in `BUSINESS-RULES.md` › *The eleven*. All 22 cases passed. Around them the
ordinary work was done once more: a sales order with a widget and a service confirmed, locked, unlocked and given another line
(S00482); a request for quotation with a note and a product (P00144); a journal entry confirmed (MISC/2026/00008); an applied
bank line unreconciled and validated again; a posted bill reset to draft and confirmed again (BILL/2026/00020, 324.00 on both
sides). The run history of every workflow, 23:29:30 to 23:54, and of the documents' workflows to 23:58: one failed run, not from
a rule (23:42:35, *Projects: a project that tracks timesheets gets its analytic account*: a colleague's test project was
deleted while it ran; see `WORKFLOW-ERRORS-2026-12.md`).

Found: the order lines' *Batch Operation* › *Edit* goes round the rule that fixes the product of a confirmed line (tried, not
saved). Not tried: a list's batch edit on posted bills, and whether a workflow's write is refused by a server-checked rule.

## After the run — forty-eight business rules built and tested on 24 Dec (04:15–05:56)

The user approved the rest of the 69 on one condition: they must not cause errors ("48 条还没有建的 确保建了不会引发错误 然后可以建 我这边
approve了"). All 48 are live; the table with both sides of each test is in `BUSINESS-RULES.md` › *The forty-eight*. Around them the
ordinary work was done from start to end:

- a till session: opened with 125.00, a widget sold for 100.00 cash, 10.00 taken out, closed at 215.00 with a difference of 0.00
  (POS/2026/00071, order POS/2026/12/00344);
- a quotation with a discount, confirmed, its delivery reserved, unreserved and reserved again (S00538, WH/OUT/01887);
- an internal transfer with one wrong line set to 0, sent to a shelf and validated (WH/INT/01925);
- a bill with two lines, one taken out, confirmed, reset to draft and confirmed again (BILL/2026/00035);
- a bank charge written off (BNK1/2026/00021); an allocation for one employee through *Multiple Requests*;
- two manufacturing orders, one with its bill filled in by itself, one whose product has only a kit bill.

**Run history:** every run of the 1,188 workflows that are on, 04:15 to 06:04. Six failed, none because of a rule; the causes are in
the same section. The colleagues' own tests ran through the new rules all that time.

Not tried: whether a workflow's write is refused by a server-checked rule. The one company was not saved (D2-01).

## After the run — the 78 settings of the scan built and tested on 24 Dec (11:11–14:39)

The user: "78 条全部建". All 78 are live, and N50, which Casimir had built that morning, was looked at too. What was refused and what
passed stands beside each in `BUSINESS-RULES.md` › *The scan of 24 December*, with the 18 workflows that got a check. Around them the ordinary work was done from start to end:

- an expense of 30 submitted and approved, one of 0 refused; a day off approved, a Saturday refused; an own allocation refused;
- three documents on an archived journal, account and analytic account refused, put right and posted (BILL/2026/00040 and 00041, MISC/2026/00012);
- a till session opened, an order without a customer refused on account, paid with a customer, the session closed (POS/2026/00075);
- two repairs invoiced, one with a service of 0 that the notice names (WH/RO/00043 and 00008);
- a work order refused at a blocked work center, then started and finished; a normal count, and the count of a kit refused;
- a reordering rule for a kit: nothing ordered, and the rule says why. The colleagues' own orders ran through the same check.

**Run history:** every run of the 1,202 workflows that are on, 11:14 to 14:59. Six failed, none stopped: one was ours (*Confirm one document*, 12:11:58, put
right at 12:13), five were Teh Li Wei's «ZZ TEST …» trials.

**Not tried:** the extra check on the Hard Lock Date and a Hard Lock Date in the future. An accepted one can never be undone, and there is one real company.

## Set up so the tests follow the business model

On the user's rule (20 Dec: "All the test must fulfil business model, if not retest it"), a test that used a stand-in
was done again the way a business would do it.

| What | Why |
|---|---|
| Operation Types **Shah Alam: Repairs** (WH/REP/, Shah Alam Warehouse, WH/Stock → Production) and **Shah Alam: Manufacturing** (WH/MFG/, WH/Stock → WH/Stock), both of the Internal Transfer kind | The first repair and MO used the build's *TEST MRP 27 - Shah Alam: Manufacturing*; there is no Repair or Manufacturing kind (F07-1). They are real configuration, not TEST data: keep or remove them |
| Products **TEST QA Travel** (Service, cost RM 80 — a per diem; Expense Account 660600 Travel & Transportation Costs) and **TEST QA Hotel** (Service, no cost, purchase tax 8% S, 660600) | An expense category with no account books nowhere; Odoo treats a category with a cost as a fixed rate and one without as an amount the employee types |
| TEST QA Employee: Expense Approver Boon Hong Chai (Travis); no Related User | So Travis approves the expenses as a manager, not as their owner |
| Account **510900 TEST QA Export Sales**; fiscal position **TEST QA Overseas** (510000 → 510900, Detect Automatically off); tax **TEST QA 0% EXP S** (Sales, Services, 0 %, Tax Group Not Applicable, fiscal position TEST QA Overseas, Replaces 8% S and 6% S); TEST QA Service's sales tax 8% S; contact **TEST QA Overseas Customer** (Singapore, fiscal position TEST QA Overseas) | An export of services is the business case for a fiscal position: a 0 % tax and its own income account replace the local ones |
| **TEST QA Journal** (TQA, Miscellaneous), **TEST QA 45 Days**, **TEST QA Incoterm** (TQA) | Made to test Archive and Unarchive; they and the three records above were archived, unarchived and **left archived** |
| TEST QA Employee: Time Off Approver Travis, Hourly Cost 40.00, tag TEST QA Remote worker. Time Off Type *TEST TimeOff 33 - Paid (approver and officer)*: Notify HR Travis and Duration Type Day | Validate needs the type's officer (Notify HR); the TEST type had none, and its required Duration Type was empty. The hourly cost is what a timesheet costs |
| Maintenance team **TEST QA IT Support** (Travis), category **TEST QA Computers**; model category **TEST QA Compact** set on the build's model *TEST Fleet 35 - Van* | A request needs a team; a vehicle reads its category from its model |
| State **Central Singapore** (code SG-01, country Singapore) | MyInvois needs a state on every party, and Odoo's base data has no states for Singapore (a party outside Malaysia has its state sent as "17"). Real configuration, not TEST data: the self-billed bill of F15 needs it for TEST QA Overseas Supplier |
| Operation Type **Shah Alam: Internal Transfers** (Internal Transfer, Shah Alam Warehouse, WH/INT/, barcode WHINT, WH/Stock → WH/Stock, reserve at confirmation; as Kuala Lumpur's) | The Shah Alam warehouse had none, while the other three warehouses each have one and Odoo makes one for every warehouse: stock could not be moved between its own places. Made to move P00033's 10 TEST QA Widget onto the shelf (WH/INT/00666) |

**Retested:** F06 — a new MO WH/MO/00009 under Shah Alam: Manufacturing (Done; transfers WH/MFG/00647–00648), because
WH/MO/00007 used the TEST type. F07 — WH/RO/00005 under Shah Alam: Repairs with TEST QA Part consumed (part move
WH/Stock → Production, Done) and WH/RO/00006 with a part through Confirm → Cancel → Set to Draft, because WH/RO/00004 had no
part and the TEST type; WH/RO/00004 is kept and does not count.

**F08 Expenses, as run:** a per diem (2 × RM 80) submitted, approved by Travis, posted as Purchase Receipt
BILL/2026/00013 to the employee's work contact and reimbursed by PBNK1/2026/00015 → Paid; a hotel bill (RM 216 with
8% S: 200 + 16) posted as BILL/2026/00014, which the accountant reset and cancelled (the expense back to Approved), corrected
to RM 194.40, re-posted as BILL/2026/00015 and reimbursed in two payments, PBNK1/2026/00016 (100.00 → In Payment) and PBNK1/2026/00017 (94.40 → Paid); a duplicate claim
refused (first without a reason: the expense asked for one) and reset; a hotel paid with the company card, Paid at once
by BNK1/2026/00016 (Dr 660600 100 + 8, Cr 210100 Cash At Bank 108), undone and re-posted as BNK1/2026/00017. The
expense date is the Malaysian date (an expense made at 07:42 on 20 Dec, while UTC was still 19 Dec, is dated 20 Dec).
None of these documents is a Customer Invoice, so MyInvois's *Send To MyInvois on Confirm* (Customer Invoice and
Posted only) did not run.

**F09 Invoicing, as run:** export quotations S00281 and S00283 took TEST QA 0% EXP S through the fiscal position (after
F09-2) and S00283's draft invoice booked 510900; that invoice was cancelled, not posted (decision 1). A vendor bill with
30 Days fell due 2027-01-19; *Update Taxes and Accounts* under TEST QA Overseas dropped its purchase 8% S — as the
tenant's Odoo does (saas-19.4 `map_tax`: a tax no replacement names stays only if it belongs to no position or to this
one; the 19.0 source under `addons/` keeps it); *Switch into
invoice/credit note* made it the vendor credit note RBILL/2026/00002 (an open credit of 200.00); *Credit Note* on
BILL/2026/00016 (324.00) made RBILL/2026/00003, matched at once (the bill Reversed). Statement *TEST QA Statement 20 Dec*
(start 350.00, end 190.00): a charge typed twice made the statement a Problem; the duplicate was deleted (the run's one
allowed delete, decision 4) and its entry BNK1/2026/00019 cancelled; the per diem line −160.00 (BNK1/2026/00018) was
validated, unreconciled from both sides and matched again (#125). A 0.00 match #123 (BNK1/2026/00018 – PBNK1/2026/00015)
stays from the round trip. Profit and Loss for December and Aged Payable at 20 Dec computed (TEST QA Vendor −200.00). A
bill imported from Excel took its due date from the payment terms (F09-5) and was cancelled. MyInvois pages were only
opened: the company is in Pre-Production and 26 contacts lack the details MyInvois needs; nothing was sent.

**F10 CRM, as run:** *TEST QA Opportunity - 20 laptops for a branch office* went New → Qualified (40 %) → Proposition
(70 %) → New Quotation S00284 → Won (100 %); *TEST QA Opportunity - lost to a competitor* was lost with a reason and
restored (the reason cleared). Activities were scheduled from a lead, one cancelled and one marked done. Every stage
has Days to rot 0, so *Lead Rotting Alert* was not set off (decision 5). A TEST QA sales team, campaign, medium, lost
reason and recurring plan were made, archived, unarchived and **left archived**. Not run: reassigning an activity — its
Assigned To is required, and another person would be notified (decision 3).

**F11 HR, Fleet, Maintenance, Project, as run:** TEST QA Employee archived with a departure reason and unarchived; an
allocation of 14 days through Approve → Second Approval → Validate, another of 3 days refused; time off on 28 Dec
approved — it wrote one timesheet line (8.00 h, project Internal, task Time Off) — 29 Dec refused, 30 Dec cancelled
(no lines). An applicant refused as Spam, restored, moved to Contract Signed and hired with *Create Employee* (its work
contact made, F08-1). Vehicle *TEST QA 1234* with driver TEST QA Employee; a leasing contract (F11-1 found here), an
Omnium contract, its renewal cancelled. Equipment *TEST QA Laptop* (used by TEST QA Employee, whose form lists it); a
request took the team and technician from it and went New Request → In Progress → Repaired, Close Date today. Project
*TEST QA Project - laptop rollout* got its analytic account; its task started in the project's first stage; a 3-hour
timesheet for TEST QA Employee booked −120.00 on the project's account (Hourly Cost 40.00), and Time Spent / Remaining
read 3 / 7 on the task and 3 / 37 on the project. TEST QA tags made and used: employee, project, vehicle, repair
(on WH/RO/00005).

**Seen, not changed:** the time off's timesheet line is named "Time Off:" when the request has no description, and its
Timesheet User reads *Workflow* (Odoo: "Time Off (1/1)", the employee's user). A maintenance request has no default
Employee (Odoo: the requester's employee). The first leasing contract of TEST QA 1234, made before F11-1's fix, moved
to Running when Phase 6 ran the nightly job by hand (*Execute Now*, 14:57). Profit and Loss for December reads Stock Variation
−223,745.00 against revenue 1,836.00 — stock entries made outside this run, not checked further.

## Phase 4 — every worksheet in use (20 Dec)

Phase 1 opened all 149 worksheets and F01–F11 used most of them in their flows. Phase 4 (logs p18–p38, p40–p43) used
the rest directly: it made and edited the configuration records (*TEST QA records* below), broke each validation rule,
pressed the buttons a business would press, and compared the interaction rules with the forms.

**Validation rules — 25 refused a bad value with the rule's own message** (the change was then discarded): Orders
(prepayment 150 %), Order Lines (quantity 0 on S00276's line, below the 1 delivered), Reordering Rules (Min above Max),
Contacts (no name), Products (negative cost), Chart of Accounts (a receivable account that is not reconcilable), Fiscal
Positions (one end of a zip range), Payment Terms (early discount of 0 % and of 0 days), Payment Term Lines (150 %),
Payments (a negative amount), the invoice's Pay dialog (0.00), Incoterms (a four-letter code), Cash Moves (amount 0),
Locations (a negative count frequency), storage capacity lines (negative, zero, both or neither of product and package
type), Units & Packagings (contains 0; no reference unit; the picker does not offer a unit as its own reference) and
Price Rules (margins, dates, rounding). Three cannot be broken from the form, by design: a customer invoice's Journal
offers only sale journals and a bill's only purchase journals, and a product variant's cost is read-only.

**Buttons and records:**
- Companies › *Test Connection*: "Connected on 2026-12-20 15:07: LHDN confirmed your TIN" (Pre-Production).
- Vendor bill BILL/2026/00017 (TEST QA Hotel, 150.00 + 8 % = 162.00) confirmed; *Pay* refused 0.00; *Add* matched the open
  vendor credit RBILL/2026/00002. The bill reads 0.00 due and *Reversed* — as Odoo 19 shows a bill settled only by credit
  notes (`account_move.py` `_compute_payment_state`) — and the credit has 38.00 left, Partially Paid.
- Vendor payment PBNK1/2026/00018 (25.00): Confirm → Mark as Sent → Unmark as Sent → Mark as Sent → Reject → Rejected.
- Storage category TEST QA Small parts: *Add a Capacity* (TEST QA Part, 100) and *Locations* (TEST QA Bin A1); package type
  TEST QA Carton 40x30: *Add a Capacity* (20).
- Receipt WH/IN/00651 typed by hand (5 TEST QA Part from TEST QA Vendor): *Add a Product*, *Mark as To Do* (Ready, quantity 0:
  P4-2), *Moves*, *Put In Pack* (quantity 5), *Validate* — stopped until P4-4 was fixed, then Done: the parts went to WH/Stock/
  TEST QA Bin A1 by the TEST QA Part putaway rule, in PACK/00042, with its Package History and Stock Ledger lines (the ledger
  after the hourly sync); *Assign All*.
- Delivery WH/OUT/00652 (TEST QA Part × 1 for TEST QA Customer) made and cancelled (*Cancel Transfer*); its move's *Detailed
  Operations* opens (P4-5).
- Batch BATCH/00031 › *Transfers* lists WH/IN/00636 and 00637; *Add to Wave* is not offered on a done batch. Scrap SCRAP/00029 ›
  *Stock Operation* lists its done move.
- Activities: after P4-1, the plan step; Leads › More › *Apply Activity Plan* made the activity; Activities › *Reschedule* moved
  it to 23 Dec 10:00.
- Accrual plan TEST QA Monthly accrual: a milestone added in the plan's form (at allocation creation, 1 day monthly, carried
  over). Driver History lists TEST QA Employee for TEST QA 1234.
- POS: the run's sessions are Closed & Posted; a POS order offers only *Invoice* / *Create Invoices* (not pressed, decision 1).
- Read as found, nothing pressed: Valuation Adjustments (three cost revaluations of myPhone 16, 8 Dec), Barcode (one station
  per warehouse; nothing scanned).

**Interaction rules** (show, hide, require, read-only): a checker compared 176 rules on 43 worksheets with the forms — each new form and up to three saved records
(logs p28, p30, p40). Every disagreement it reported traced to something it cannot read: a hint or placeholder read as a
value (Invoices' Type, Purchase Orders' Status, Fiscal Positions' Foreign Tax ID), an option strip read as all its
options (Product Type, Price Rules' Apply, Tax Computation), an empty table read as filled (Batch Transfers' Transfers), a
label used twice (Routes' *Warehouses*, Operation Types' *Source* and *Destination Location*, Products' *Sales*), section
headers (Locations' Cyclic Counting and Logistics; Operation Types' batch, package and lot sections) and rules on a table's
columns (Purchase Orders' Received and Billed). Checked by eye on every tab (log p43): a delivery type and Dropship in
Operation Types, TEST QA Bin A1 in Locations, the Dropship route and the TEST QA Widget price rule each show and hide what
their rules say. Not checked by eye: Purchase Orders' Received and Billed columns. Not reached: some saved records of
Activities (a grouped list the checker could open only one row of) and Leads' first row.

## Phase 5 — the 19 roles (20 Dec)

Each role was previewed with *Select Role* — which acts on the whole account, so nothing else ran meanwhile — its whole menu
read, the checks below made, and the preview ended (the chip read *Select Role* again). The first pass (log p23) was too weak:
it clicked the first menu text, which for Contacts, Employees and Time Off is the section header; it could not reach
worksheets in closed menu groups; it read only the groups that happened to be open; and it never read field labels. All 19
roles were done again with a stricter script (log p39), and all pass.

| Role | Menu items (of 169) | Checked, as designed |
|---|---|---|
| R01 Administrator | 169 | Invoices: add |
| R02 Operator | 139 | Orders: all 59, add |
| R03 Developer | 169 | Orders: this account's 12 of 59, add |
| R04 Member | 56 | menu only |
| R05 Accounting Administrator | 28 | Chart of Accounts and Invoices: add; Companies: no add |
| R06 Accountant | 26 | Invoices and Journals: add; Chart of Accounts: no add |
| R07 Invoicing | 23 | Invoices: add; Journals: no add; a contact shows no Account Receivable or Payable |
| R08 Accounting Read-only | 24 | Invoices: no add; Accounting Reports: add |
| R09 Salesperson - Personal Pipeline | 26 | Leads: 6 of 17, all this account's, add; Orders: 12, add; Sales Teams: no add |
| R10 Sales Manager | 28 | Leads: all 17, add; Sales Teams: add |
| R11 POS Cashier | 27 | POS Orders: all 18, add |
| R12 POS Manager | 28 | POS Configs: add |
| R13 Inventory User | 36 | Transfer: add |
| R14 Inventory Administrator | 37 | Transfer and Warehouses: add |
| R15 HR Officer | 15 | Employees: add, Hourly Cost shown; Contacts: no add |
| R16 Employee | 9 | Employees: no add, Hourly Cost hidden; Time Off: add |
| R17 Time Off Officer | 7 | Time Off: add; Departments: no add |
| R18 Recruiter | 11 | Applicants: add; Refuse Reasons: no add |
| R19 Fleet Manager | 13 | Vehicles: add; Contacts: no add |

Cannot be told apart with this account: R16's "own requests" from all requests — every one of the 19 time-off requests was
made by this account.

## Phase 6 — schedules, webhook, packaged process (20 Dec)

S01–S15 each show Done runs at their times (S02 *Activity Due Reminder* runs on an activity's due date; its last was 21 Oct).
*Execute Now* on S13 (*Contracts: expiring and expired each night*) at 14:57 ran Done and moved the first TEST QA 1234
leasing contract to Running — F11-1's nightly half retested. X01 *Book a Stripe payment* has runs on 6–18 Nov; a browser cannot
make Stripe's call. X02 *Calculated Probability* has no runs: only *Lead Rotting Alert* calls it, and no stage sets that off
(Days to rot 0; decision 5).

## TEST QA records left in the app (F12)

Everything the run made is named *TEST QA …*. **Kept:** on 21 Dec 2026 the user decided the test data stays ("测试数据 不需要删"); none of it is deleted. Configuration made
for the business model is listed under *Set up so the tests follow the business model*.

| Module | Records |
|---|---|
| Contacts | TEST QA Customer, TEST QA Vendor, TEST QA Overseas Customer; tag TEST QA Key account; country group TEST QA ASEAN export; TEST QA Overseas Supplier (Singapore, LHDN's foreign-supplier TIN EI00000000030); TEST QA Overseas Customer's MyInvois details (address, State Central Singapore, TIN EI00000000020, BRN NA, phone) |
| Products | TEST QA Part, TEST QA Widget, TEST QA Serial Widget, TEST QA Service, TEST QA Kit, TEST QA Dropship Item, TEST QA Travel, TEST QA Hotel; categories TEST QA Category, TEST QA Spare parts; unit TEST QA Box of 12; pricelist TEST QA Export pricelist and a price rule for TEST QA Widget; combos TEST QA Combo and TEST QA Meal choice; vendor prices for TEST QA Widget and TEST QA Dropship Item; TEST QA Avco Bolt (TEST QA Spare parts, now at Average Cost (AVCO); cost 15.00, 15 on hand) |
| Sales, CRM | Orders S00275–S00284; opportunities *TEST QA Opportunity - 20 laptops for a branch office* (Won) and *- lost to a competitor* (restored); sales team, campaign, medium, lost reason, recurring plan (archived); CRM tag TEST QA Hot lead; stage TEST QA Negotiation; source TEST QA Trade fair Dec 2026; S00285–S00287; opportunity *TEST QA Opportunity - rotting check*; opportunity *TEST QA Opportunity - rotting check* (in TEST QA Negotiation, Days to rot 1); S00288 (TEST QA Avco Bolt × 5, delivered in WH/OUT/00663, not invoiced) |
| Activities | Type TEST QA Site visit; plan TEST QA New customer onboarding (step TEST QA welcome call); the activity *TEST QA welcome call* (due 23 Dec) |
| Inventory | Bin WH/Stock/TEST QA Bin A1; storage category TEST QA Small parts; package type TEST QA Carton 40x30; putaway rule TEST QA Part → TEST QA Bin A1; reordering rule for TEST QA Widget (REO/00013); route TEST QA Cross-dock; scrap reason, return reason, delivery method TEST QA Courier and its price rule; receipts WH/IN/00636, 00637, 00651; delivery WH/OUT/00652 (cancelled); batch BATCH/00031; scrap SCRAP/00029; package PACK/00042; receipt WH/IN/00655 (3 TEST QA Part, Done); reordering rule REO/00014 TEST QA Part at WH/Stock (Buy, TEST QA Vendor); TEST QA Part's route Buy and vendor line TEST QA Vendor; location WH/Output/TEST QA Bay; reordering rules REO/00012 (TEST QA Widget at WH/Stock/Shelf 1, Buy) and REO/00015 (TEST QA Widget at the bay, Stock Replenishment); receipts WH/IN/00656 and WH/IN/00657 (Done); internal transfers QAR07INT00658 and QAR07INT00659 (cancelled); internal transfer WH/INT/00666 (10 TEST QA Widget, WH/Stock → WH/Stock/Shelf 1, Done) |
| Invoicing | Bills BILL/2026/00013–00017, vendor credit notes RBILL/2026/00002–00003; payments PBNK1/2026/00015–00018; bank entries BNK1/2026/00016–00019; statement TEST QA Statement 20 Dec; journal TEST QA Journal, payment term TEST QA 45 Days, incoterm TEST QA Incoterm (archived); tax TEST QA 0% EXP S, fiscal position TEST QA Overseas, account 510900 TEST QA Export Sales; account 199901 TEST QA Opening Cash (opening balance back to 0; the company's opening entry MISC/2025/00001 stays, Draft, empty); report *Inventory Valuation as of 21/12/2026* and its cancelled closing entry; imported bill *TEST QA import 2 (no vendor)* (cancelled); draft invoice dated 18 Dec (cancelled); INV/2026/00017, INV/2026/00018 (cancelled with CINV/2026/00002), RINV/2026/00002, PBNK1/2026/00019–00020; BILL/2026/00018 (TEST QA Overseas Supplier; cancelled with its self-billed e-invoice); CINV/2026/00003 (POS consolidated e-invoice, cancelled on MyInvois); INV/2026/00019 (POS/2026/12/00263 invoiced to TEST QA Overseas Customer; Valid on MyInvois Pre-Production) |
| Point of Sale | Terminal TEST QA Shop and its sessions (Closed & Posted); POS category TEST QA Snacks, coin TEST QA RM 1 coin (old), note TEST QA No ice, preset TEST QA Takeaway, printer TEST QA Kitchen printer; sessions POS/2026/00044–00046 (Closed & Posted); POS/2026/12/00263, invoiced on 21 Dec to TEST QA Overseas Customer (INV/2026/00019); payment method TEST QA Cash Drawer |
| Purchase | Four purchase orders for TEST QA Vendor; P00028 (TEST QA Part × 16 from REO/00014 and TEST QA Widget × 20 from REO/00012; confirmed, received in WH/IN/00656) and P00029 (TEST QA Widget × 20 from REO/00012; received in WH/IN/00657); P00030 (TEST QA Avco Bolt × 10; cancelled with its empty receipt WH/IN/00660, F03-3c), P00031 (× 10 at 10.00, received in WH/IN/00661) and P00032 (× 10 at 20.00, received in WH/IN/00662); P00033 (TEST QA Widget × 10 from REO/00012; received in WH/IN/00664 onto WH/Stock, F03-3d, then moved to the shelf by WH/INT/00666) and P00034 (× 10 from REO/00012; received in WH/IN/00665 onto WH/Stock/Shelf 1) |
| Manufacturing, Repair, Maintenance | BoM for TEST QA Kit, work center TEST QA Assembly bench, operation TEST QA Assemble the kit; WH/MO/00009; WH/RO/00004–00006, repair tag TEST QA Customer return; equipment TEST QA Laptop, category TEST QA Computers, team TEST QA IT Support, request TEST QA Laptop screen flickers |
| Project | TEST QA Project - laptop rollout, task stages TEST QA To Do / Done, task TEST QA Task - image the laptops, tag TEST QA IT rollout |
| Employees, Time Off, Recruitment | TEST QA Employee, TEST QA New Hire, TEST QA New Hire 2 and 3, TEST QA Applicant (hired); department TEST QA IT, work location TEST QA Home office, employment type TEST QA Intern, departure reason, salary structure type, employee tag TEST QA Remote worker, job position TEST QA Support Engineer; time off type TEST QA Unpaid leave, accrual plan TEST QA Monthly accrual (two milestones), mandatory day TEST QA Company event day, allocations and time off of TEST QA Employee; stage TEST QA Technical test, applicant tag, degree, refuse reason, job board, recruitment source |
| Fleet | Vehicle TEST QA 1234, manufacturer TEST QA Motors, model TEST QA Hatchback, model category TEST QA Compact, state TEST QA In workshop, tag TEST QA Pool car, service type TEST QA Tyre change; its leasing and Omnium contracts and the cancelled renewal; a service and odometer readings |
| Expenses | *TEST QA Per diem, client visit (2 days)*, *TEST QA Hotel, client visit (1 night)*, *TEST QA Per diem, duplicate claim (1 day)*, *TEST QA Hotel paid with the company card* |
| 23 Dec, evening (the ten workflows) | P00136, P00137 (cancelled), P00140 (TEST QA Short-lived Bolt × 5, received in WH/IN/01530; the product is deleted), WH/MO/00074 (cancelled); department TEST QA Workshop; tasks TEST QA Task without a project, TEST QA Short task; five hours *TEST QA hours, …* and *TEST QA short, …*; *TEST QA analytic item, not hours* and *item 2, not hours*; an empty draft bill (0.00); STJ/2026/00019; three requests of TEST QA Unpaid leave (one Refused, two Cancelled). Deleted as part of the tests: P00138, P00139, WH/MO/00075, WH/MO/00076, TEST QA Gone Department, TEST QA Leaver, TEST QA Old Manager, TEST QA Short Project |
| 23 Dec, night (the eleven rules) | S00482 (TEST QA Customer: TEST QA Widget × 2, TEST QA Service × 1; confirmed, its delivery WH/OUT/01594 Ready), P00144 (TEST QA Vendor: a note and TEST QA Widget; a request for quotation), product category TEST QA Category without accounts (Periodic), MISC/2026/00008 (*TEST QA bank fee*, 100.00, Posted), reconciliation model TEST QA Early payment discount (2 %, switched off), payment method TEST QA On account at the till (Customer Account, switched off). Changed: one draft bill's TEST QA Hotel line has quantity 2 (was 1) at 250.00. Changed and set back: the unit of TEST QA Bolt Kit, BILL/2026/00020, the bank match of TEST QA per diem reimbursement |

| 24 Dec, night (the forty-eight rules) | S00538 (TEST QA Widget × 3, a note, 10 %; confirmed, 243.00, delivery WH/OUT/01887 Ready), S00554 (cancelled), a section on P00144 and its quantity now 2; WH/INT/01925 (Done), BILL/2026/00035 (20.00, Posted); WH/MO/00099 (0.5, confirmed), WH/MO/00104 and 00105 (Draft); a part on WH/RO/00006; POS/2026/00071 and its order; bank transaction *TEST QA bank charges December*; expense *TEST QA parking at the client* (Draft); reordering rule TEST QA Widget at WH/Stock/Shelf 2 (snoozed until 15 Jan 2027); mandatory day *TEST QA Stocktake days* (28 Dec 2025); time off types *TEST QA Errand by the hour* and *TEST QA Half-day leave*, three requests and two allocations of TEST QA Employee, the request *TEST QA replacement day*; project *TEST QA Office move*; contact *TEST QA contact entered twice* (archived). Changed: contract dates on TEST QA New Hire 2, the receipt text of TEST QA Shop, the remark of TEST QA Cash, the account of TEST QA Journal, the phone of TEST Expense 37 - Mona; TEST HR 32 - Alice no longer has Travis's user and got the Employee Type *Employee*. Three *TEST QA throwaway team* records were made and deleted |
| 24 Dec, day (the 78 settings) | Listed in `BUSINESS-RULES.md` › *The scan of 24 December* › *Test records it left*. In the sandbox org: the trial app *HAP Unique Index Trial* `142e4091-e98b-4f2e-b1a3-de82935d379f` |

## Left as ZZ obsolete

| What | Why |
|---|---|
| Rule *ZZ obsolete – Inventory: an operation stays on its transfer* `6b2c2f3860452c88e559432c` on Transfer, switched off | Built 24 Dec, 04:29, for D5-06; it took *New Stock Move* away too. A field setting does the job now |
| Workflow `6b2708c5becccd95cfc6a881` *ZZ obsolete – unused shell (work contact workflow made again with a trigger condition)*, switched off | An empty shell made with the hap CLI before F08-1 was built with the MCP |
| Contact *ZZ obsolete – TEST QA Employee (made by a broken test run)*, archived | Made by F08-1's first run, whose link step stored text instead of the contact |

## Mistakes made by the run, and undone

On 24 Dec, 11:37 to 12:11, the new checks in *Start*, *Done* (Work Orders) and *Submit* (Expenses) refused everything, because the branch read a roll-up and a
formula with the wrong field type. A colleague's test order «TEST PR Assemble» was refused twice (11:37, 11:57). From 12:00 to 12:13 *Confirm one document* failed for a
like reason, seen only by our own test. From 11:38 to 12:16 four *Archive* buttons refused too much. All of it was found by the browser test and put right (`BUSINESS-RULES.md` ›
*What went wrong while building*).

On 24 Dec, 04:29 to 04:32, the first form of D5-06 hid *New Stock Move* on every transfer that was confirmed or further. Seen in the
browser test, switched off after three minutes and built another way. No run failed and no record was made wrong by it.

On 24 Dec at 04:18 the test mandatory day was put on 28 December 2026 for the whole company, a day a colleague could ask for. At
04:20 it was moved to 28 December 2025.

On 23 Dec at 22:08 a test script opened the wrong row of the Employees list and deleted **TEST QA Employee** instead of TEST
QA Old Manager (the text it looked for also stood in the row's *Manager*). Restored from the recycle bin at 22:10 and
compared: same record, all links back (allocations, hours, equipment, expenses, monthly timesheet, time off, vehicle),
same balances. The restore made a second, equal Time Off Balance, used by nothing, which was deleted at 22:12. The script now
reads the open record's name before it deletes.

At 21:59 on 23 Dec the first version of the new notice *These hours have no employee* failed when it was sent (its receiver
was stored without `roleTypeId`); corrected at 22:00 and proven at 22:01. One failed run, on test hours.

On 21 Dec at 09:10 the F03-3 (rest) change to *Inventory Sub - Purchase line to Stock Move* added a lookup of the line's reordering rule that failed on a line with none (筛选条件值为空 记录ID — `BUILDING.md` already warns of it). From 09:10 to 14:03 a purchase order whose lines were typed by hand got a receipt with no moves, which could not be validated. The receipt workflow's run history shows one such order in that window, the run's own P00030 (13:49, TEST QA Avco Bolt, found by the AVCO test); P00028 and P00029 came from reordering rules and were fine. Fixed at 14:03 (F03-3c: both lookups ignore an empty value, and the rule's shelf is used only for the line's own rule) and republished; P00030 was cancelled in the browser, which cancelled its empty receipt WH/IN/00660, and the order was placed again.

The F03-3c fix itself broke the other path: from 14:03 to 15:11 a line made by a shelf's reordering rule was received on WH/Stock instead of the shelf (F03-3d — its check compared a Relation read in a code step with a Record ID, which never matches in a real run, though it passed the code test). One order was hit, the run's own P00033 (REO/00012, the receipt workflow's run history shows no other rule-made order in that window): its receipt WH/IN/00664 was validated by the test run before it was stopped, so 10 TEST QA Widget went to WH/Stock instead of WH/Stock/Shelf 1. They were moved onto the shelf as a warehouse would, with an internal transfer, WH/INT/00666 (p101; Stock after it: Shelf 1 40, WH/Stock 19); the Shah Alam warehouse first needed its Internal Transfers type (see *Set up …*). Fixed at 15:11 with a search step; the purchase was made again (P00034 → WH/IN/00665 → the shelf), and REO/00012's Min/Max, raised to 25/30 for the test, are back at 10/20.

On 21 Dec at 04:3x the run called its new route sub-process inside *Inventory Reordering: Order* and the scheduler's
*Inventory Sub - replenish one rule*. For a rule that already had a route, the sub-process ended on a "not found →
stop" step, which failed Order itself (子流程未全部执行成功). Found at 05:15 on the TEST rule REO/00014 and taken out at
05:17; both flows republished with their original chains. Order's run history shows only REO/00014 ordered in that
window, and the scheduler last ran on 2 Dec. The route is now filled by a separate workflow when the rule is saved.

On 21 Dec, while F03-3 (rest) was built: the new supply-location workflow first ran over the 12 routed reordering rules
with a lookup it could not search (08:43) and then with a filter the server read as "any active rule" (08:55), so their
hidden Supply Location was wrong (REO/00012 → KLU/Stock, then every rule → WH/Stock) until it was recomputed at 08:58.
Order used Supply Location only from 09:08. From 09:08 to 10:05, Order refused every internal pull ("Select an Internal
Transfer Operation Type …") because its check read the stock rule's destination as text; Order's run history shows only
the run's own REO/00012 (Buy, unaffected) and REO/00015 in that window, and the daily run is at 05:30. The first shelf
receipt WH/IN/00656 (P00028, validated 09:27) came before the detailed lines followed their move, so its 20 TEST QA
Widget were booked on WH/Stock instead of Shelf 1; they stay there as TEST QA stock (WH/Stock shows 19: it stood at −1
after an outgoing line of 20 Dec, 05:19, at the time of the TEST QA Shop sale POS/2026/12/00263), and the cycle was run
again with P00029 / WH/IN/00657.

On 21 Dec at 10:49 the first version of the rule *Stage is fixed on a lost opportunity* also made Stage read-only when
*Active* "is 0"; that condition matched open opportunities too, so Stage stayed locked on every lead (the form showed it
greyed). Before that hour Stage had been hidden and read-only anyway, so nobody lost a way to work. Found by the browser
check at 11:34 (p87), the rule was switched off to confirm it was the cause, and rewritten at 11:4x to Status is Lost
only (an opportunity is archived here by Lost).

On 21 Dec the run left two stray Stock lines while the merge workflow was being fixed (BAL/00380 at 04:12 and
BAL/00382 at 04:40); both were deleted in the browser, and the merge now removes such lines itself.

On 20 Dec at 12:17 the empty Lost dialog of F10-1 stopped the script, and its recovery step pressed the dialog's OK:
*TEST QA Opportunity - lost to a competitor* was marked Lost with no reason (its log: "Action button Lost"). It was
restored at 12:23 and, after the fix, lost again with a reason and restored. The recovery step now presses only Discard, Don't save
or Leave — never OK or Confirm.

On 19 Dec at 14:55 the script searched Stock for "TEST QA Part", opened **BAL/00043** — a teammate's line for myPhone
16 at WH/Stock with lot "QA TEST-INV DRAFT-FILL 20261007 partial Lot 0", which the search also matched — and counted
and applied 20 on it (On Hand 0 → 20, value RM 71,200, move line SML/00851). Found on 20 Dec; counted back to 0 and
applied (On Hand 0, value RM 0.00). Its log keeps both counts. The row opener now requires the row to contain the
product too.

On 20 Dec from 14:41 to 14:45 a probe script left the account in the *Sales Manager* role preview. *Select Role* acts on
the whole account, so four steps of the run then going on failed or did not load (Scrap Reasons, Departure Reasons, Salary
Structure Types, the Reordering Rules check). The preview was ended at 14:45 and the four steps were redone (logs p24, p21).
No data changed. Since then role previews ran with nothing else running, and every role script ends the preview in a
final step.

The first fix of P4-4 (published 17:22) acted on the shelf's storage category, not the cause; it was undone at 17:38 with
the real fix. No other receipt was validated in between.

The p20 script made TEST QA Monthly accrual's milestone *Twice a month*, though its step said monthly (it took the first
option that matched "month"). A *Monthly* milestone was added in p42; the plan keeps both.
