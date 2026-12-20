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
Employee (Odoo: the requester's employee). The first leasing contract of TEST QA 1234 was made before F11-1's fix and
stays New until the job at 00:50 on 21 Dec runs — check it then. Profit and Loss for December reads Stock Variation
−223,745.00 against revenue 1,836.00 — stock entries made outside this run, not checked further.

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
