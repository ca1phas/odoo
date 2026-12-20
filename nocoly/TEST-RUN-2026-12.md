# EMS whole-app browser test run — fixes and findings (19–20 Dec 2026)

The run follows the test plan artifact *EMS test plan* (`nocoly/artifacts/ems-test-plan/`; the log is `log.json`).
Every test is done in the browser. On the user's word ("when got error direct fix it, no need get approval"), errors
are fixed directly with the tool the plan's Fix rules pick, read back, and re-tested in the browser. Backups of
everything replaced are in `nocoly/build/backups/` (not committed). Times are app time (UTC+8).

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

## Left for the owners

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

Everything the run made is named *TEST QA …* (TEST data is not cleaned up without the owner's word). Configuration made
for the business model is listed under *Set up so the tests follow the business model*.

| Module | Records |
|---|---|
| Contacts | TEST QA Customer, TEST QA Vendor, TEST QA Overseas Customer; tag TEST QA Key account; country group TEST QA ASEAN export |
| Products | TEST QA Part, TEST QA Widget, TEST QA Serial Widget, TEST QA Service, TEST QA Kit, TEST QA Dropship Item, TEST QA Travel, TEST QA Hotel; categories TEST QA Category, TEST QA Spare parts; unit TEST QA Box of 12; pricelist TEST QA Export pricelist and a price rule for TEST QA Widget; combos TEST QA Combo and TEST QA Meal choice; vendor prices for TEST QA Widget and TEST QA Dropship Item |
| Sales, CRM | Orders S00275–S00284; opportunities *TEST QA Opportunity - 20 laptops for a branch office* (Won) and *- lost to a competitor* (restored); sales team, campaign, medium, lost reason, recurring plan (archived); CRM tag TEST QA Hot lead; stage TEST QA Negotiation; source TEST QA Trade fair Dec 2026 |
| Activities | Type TEST QA Site visit; plan TEST QA New customer onboarding (step TEST QA welcome call); the activity *TEST QA welcome call* (due 23 Dec) |
| Inventory | Bin WH/Stock/TEST QA Bin A1; storage category TEST QA Small parts; package type TEST QA Carton 40x30; putaway rule TEST QA Part → TEST QA Bin A1; reordering rule for TEST QA Widget (REO/00013); route TEST QA Cross-dock; scrap reason, return reason, delivery method TEST QA Courier and its price rule; receipts WH/IN/00636, 00637, 00651; delivery WH/OUT/00652 (cancelled); batch BATCH/00031; scrap SCRAP/00029; package PACK/00042 |
| Invoicing | Bills BILL/2026/00013–00017, vendor credit notes RBILL/2026/00002–00003; payments PBNK1/2026/00015–00018; bank entries BNK1/2026/00016–00019; statement TEST QA Statement 20 Dec; journal TEST QA Journal, payment term TEST QA 45 Days, incoterm TEST QA Incoterm (archived); tax TEST QA 0% EXP S, fiscal position TEST QA Overseas, account 510900 TEST QA Export Sales |
| Point of Sale | Terminal TEST QA Shop and its sessions (Closed & Posted); POS category TEST QA Snacks, coin TEST QA RM 1 coin (old), note TEST QA No ice, preset TEST QA Takeaway, printer TEST QA Kitchen printer |
| Purchase | Four purchase orders for TEST QA Vendor |
| Manufacturing, Repair, Maintenance | BoM for TEST QA Kit, work center TEST QA Assembly bench, operation TEST QA Assemble the kit; WH/MO/00009; WH/RO/00004–00006, repair tag TEST QA Customer return; equipment TEST QA Laptop, category TEST QA Computers, team TEST QA IT Support, request TEST QA Laptop screen flickers |
| Project | TEST QA Project - laptop rollout, task stages TEST QA To Do / Done, task TEST QA Task - image the laptops, tag TEST QA IT rollout |
| Employees, Time Off, Recruitment | TEST QA Employee, TEST QA New Hire, TEST QA New Hire 2 and 3, TEST QA Applicant (hired); department TEST QA IT, work location TEST QA Home office, employment type TEST QA Intern, departure reason, salary structure type, employee tag TEST QA Remote worker, job position TEST QA Support Engineer; time off type TEST QA Unpaid leave, accrual plan TEST QA Monthly accrual (two milestones), mandatory day TEST QA Company event day, allocations and time off of TEST QA Employee; stage TEST QA Technical test, applicant tag, degree, refuse reason, job board, recruitment source |
| Fleet | Vehicle TEST QA 1234, manufacturer TEST QA Motors, model TEST QA Hatchback, model category TEST QA Compact, state TEST QA In workshop, tag TEST QA Pool car, service type TEST QA Tyre change; its leasing and Omnium contracts and the cancelled renewal; a service and odometer readings |
| Expenses | *TEST QA Per diem, client visit (2 days)*, *TEST QA Hotel, client visit (1 night)*, *TEST QA Per diem, duplicate claim (1 day)*, *TEST QA Hotel paid with the company card* |

## Left as ZZ obsolete

| What | Why |
|---|---|
| Workflow `6b2708c5becccd95cfc6a881` *ZZ obsolete – unused shell (work contact workflow made again with a trigger condition)*, switched off | An empty shell made with the hap CLI before F08-1 was built with the MCP |
| Contact *ZZ obsolete – TEST QA Employee (made by a broken test run)*, archived | Made by F08-1's first run, whose link step stored text instead of the contact |

## Mistakes made by the run, and undone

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
