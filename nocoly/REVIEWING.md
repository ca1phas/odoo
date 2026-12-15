# Reviewing a worksheet

We are rebuilding Odoo's apps, one worksheet at a time, inside a Nocoly HAP app called **EMS** (first named ERP
Master, then CRM odoo). Each finished
worksheet comes with a hand-off, and a reviewer checks it against Odoo before it counts as done. This page is
everything a reviewer needs.

## What you need

- **Access to EMS** in the Nocoly organisation — https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9
- **The reference Odoo.** casimir.odoo.com (Odoo saas~19.4) expired on 22 Sep 2026 and is blocked. Use the extracts in
  `reference/odoo-19.4/`, taken from it while it lived, and the 19.0 source under `addons/`.
- **This folder** of the repository (`nocoly/`, branch `19.0`). Ask Casimir for either account.

## Where things are

| You want | Look in |
|---|---|
| What a worksheet must do, what was built, and the test results | `worksheets/NN-name.md`, or the same content as a web page (link in the table below) |
| What Odoo itself looks like for that model | `reference/odoo-19.4/<model>.md` — fields, form, list, search and records, extracted from the tenant |
| Why something was done a certain way | `DECISIONS.md` |
| How each worksheet compares to Odoo's own screen, side by side | `CROSSCHECK.md`, or the same as a web page: [Beside Odoo's Screens](https://claude.ai/artifact/W5wYQbSEBHgNvsP4mDjBVq) — the pass of 18 Sep 2026 |
| How the worksheet was built, to rebuild or change it | `BUILDING.md` and `build/<worksheet>.py` |

## How to review

1. **Read section 1, Requirements.** It lists every field with its Odoo field name, the form layout, rules, buttons,
   views and automations, and — just as important — **Not built now**, the things left out on purpose and why. Don't
   report those as missing.
2. **Open the worksheet in Nocoly** and the same model in Odoo, side by side. Check the fields, labels, what is
   required, what shows and hides, and the views.
3. **Run the test list in section 3.** Each test has steps and the expected result; the Result column is what we
   saw. Re-running every test is ideal; at least spot-check the automations — they are the easiest to get subtly
   wrong. Name any records you create `TEST …`.
4. **Read "Differences from Odoo seen in testing".** These are known; say if you disagree with how one is handled.
   `CROSSCHECK.md` adds the screen-by-screen comparison of every worksheet against the tenant, made on 18 Sep 2026.
   Two things it tells you before you start: **Odoo does not render in a background browser tab** — click into its
   window before reading a page — and the tenant's own user, being an Invoicing administrator rather than an
   accounting one, **cannot see any account field on its screens**, so several fields we built are invisible there.
5. **Report back** to Casimir: the worksheet number, the test number or field, what you saw, and what Odoo does.
   A reply of "reviewed, no findings" matters too — it is what marks the worksheet done.

Records named `TEST …` were left in the worksheet for you to inspect; they are removed after sign-off. Every other
record was seeded from the Odoo tenant.

## Status

**This table covers every hand-off, 01–38.** Every row gives the hand-off's September state and then its **live
state on 14 Dec 2026** — rows 01–15 from the Phase 1 close-out below. Row 24, Purchase, was built on 14 Dec 2026. The
table covers only what has a hand-off: the live app has 93 worksheets, including Inventory, Point of Sale and
MyInvois, which were built by other administrators and have none. For the whole app, read [`LIVE-STATE.md`](LIVE-STATE.md).

The review pages linked below, and *Beside Odoo's Screens* above, were republished on 14 Dec 2026 from
`artifacts/worksheet-NN-*.html` and `artifacts/crosscheck.html`; the earlier links were private to another account.
Each page is private to its owner until shared from claude.ai.

### Phase 1 close-out (14 Dec 2026)

Phase 1 is rows 01–15: the seven core worksheets, the six bundles and the two conformance checks. It was re-read
live on 14 Dec 2026, read-only, through the Nocoly MCP; the rules, which the MCP cannot read, were read through
hap-cli that evening. Detail:
[`LIVE-STATE.md`](LIVE-STATE.md) › *Phase 1 re-checked live* and `worksheets/15-ui-conformance.md` §7.

- **Built and standing.** Every Phase 1 worksheet is in the app, larger than at hand-off (24 contacts, 26 products,
  264 accounts, 67 invoices). The four accounting roles still hold their designed cells on all of them.
- **15's five defects:** none known to be open. The rules behind them read back as built (hap-cli); the browser is needed
  only to see them act — 06 test 12 for Delivery Address and Delivery Date, and 06 test 26 for the Journal picker, which someone has since built as a type filter. 1.2 is
  now "Auto-post until hidden everywhere", a choice for the owner. 05 test 19 (no 中止 toast) is still owed too.
- **10's two disabled rules** are still disabled (read through hap-cli) and no rule replaced them; the data still adds up to 100 %. Since the
  evening, a tick and a view flag a term that does not (owner's decision 1, `10-payment-terms.md` §4).
- **TEST records:** none left by the hand-off builds. Three test records sit in hand-off 14's CRM worksheets, made
  by hand by the CRM's builder (Sales Teams *Test*, CRM Tags *testtest*, Campaigns *test campaign*); 14 flagged two.
  The whole app's other test data is listed by owner in `LIVE-STATE.md`.
- **The four roles, per role:** `LIVE-STATE.md` › *The four accounting roles* has the table (re-read that evening).
- **Not done, and not ours to do:** a reviewer has signed off **none** of 01–13; the four accounting roles have no
  members; and those roles sit at HAP's default (own records, add, delete own, export) on 58 worksheets (56 later + 2 Purchase). The
  owner's decisions are listed in [`CLOSE-OUT-2026-12.md`](CLOSE-OUT-2026-12.md).

| # | Worksheet | Odoo model | State | Hand-off |
|---|---|---|---|---|
| 01 | Contacts | `res.partner` | Built, UI-tested 13/13; "Company, Person" display name built and its 6 tests rerun — ready for review **Live 14 Dec:** 24 contacts (the demo set), 12 workflows; no TEST record left; the four roles' cells and hidden fields hold. No reviewer sign-off recorded | [md](worksheets/01-contacts.md) · [page](https://claude.ai/artifact/AJnaLVBHooVLv5KgWA1Fn6) |
| 02 | Units & Packagings | `uom.uom` | Built, seeded (30 units), UI-tested 18/19 + 1 partly — ready for review **Live 14 Dec:** 30 units, 2 workflows; no TEST record left. No reviewer sign-off recorded | [md](worksheets/02-units-and-packagings.md) · [page](https://claude.ai/artifact/QfmDssD2rVirzTSRXgpbSp) |
| 03 | Products | `product.template` | Built, seeded (14 products), UI-tested 15/17 + 2 partly — ready for review **Live 14 Dec:** 26 products, 6 workflows; 4 *QA TEST-INV* products made by Teh Li Wei for Inventory QA (7–8 Oct) — not from this hand-off. No reviewer sign-off recorded | [md](worksheets/03-products.md) · [page](https://claude.ai/artifact/4SA8Wkag5FZwotjj722Q4r) |
| 04 | Product Variants | `product.product` | Built, seeded (one variant per product), UI-tested 16/16 — ready for review **Live 14 Dec:** 32 variants, 4 workflows; 4 of them belong to the QA products above. No reviewer sign-off recorded | [md](worksheets/04-product-variants.md) · [page](https://claude.ai/artifact/UAJ6Sx7HGdWczvKbph7QoH) |
| 05 | Journals | `account.journal` | First build by Teh Li Wei; gaps closed against casimir, seeded (7 journals), UI-tested 18/18, plus the archive guard at the end of Phase 1 — 20/21 — ready for review **Live 14 Dec:** 11 journals; the Archive guard still has no abort node (15 §7); test 19 still to run in the browser. No reviewer sign-off recorded | [md](worksheets/05-journals.md) · [page](https://claude.ai/artifact/1ZQbFiQQsAjtkM3JYTyveg) |
| 06 | Invoices | `account.move` | Skeleton by Teh Li Wei; completed against casimir, seeded (3 tenant invoices and their 3 customers), UI-tested 25/25 — ready for review **Live 14 Dec:** 67 documents, 36 workflows — see [`LIVE-STATE.md`](LIVE-STATE.md) › *Invoices in detail* Also live 14 Dec: Auto-post and Auto-post until are hidden for everyone, and the Journal picker is now filtered by type (15 §7); Purchase appended one control, *Purchase Orders*, and made 3 TEST draft bills. Tests 12, 13 and 26 still to run in the browser. No reviewer sign-off recorded | [md](worksheets/06-invoices.md) · [page](https://claude.ai/artifact/6YKpQrkS9ftakFcnQvXT24) |
| 07 | Invoice Lines | `account.move.line` | Built, mounted inside Invoices, seeded (the 8 lines of the 3 seeded documents), UI-tested 19/20 + 1 not run (test 3 re-run on 17 Sep); its one open question is now resolved — ready for review **Live 14 Dec:** 93 lines, 12 workflows — see [`LIVE-STATE.md`](LIVE-STATE.md) › *Invoices in detail* Also live 14 Dec: 3 TEST bill lines from Purchase. No reviewer sign-off recorded | [md](worksheets/07-invoice-lines.md) · [page](https://claude.ai/artifact/P2cY28AKLeusB9ibhgy8GP) |
| 08 | Product Categories | `product.category` | **Bundle 1 of 6.** Built, seeded (7 categories, all 14 products categorised), UI-tested 17/18 + 1 caveat (test 8 re-run on 17 Sep); Products gained the Category it never had, between Cost and Internal Reference — ready for review **Live 14 Dec:** 7 categories, unchanged. No reviewer sign-off recorded | [md](worksheets/08-product-categories.md) · [page](https://claude.ai/artifact/CNQBJ1YindjZbXmbDuNmAE) |
| 09 | Chart of Accounts | `account.account` | **Bundle 2 of 6.** The worksheet with the tenant's 87 accounts, and every account field on Contacts, Products, Product Categories, Journals and Invoice Lines, seeded with the tenant's values and hidden by role as Odoo hides them. UI-tested 28/28 — the role check was run on 18 Sep with role debugging — ready for review **Live 14 Dec:** 264 accounts (87 at hand-off), 7 workflows; the role hiding holds. No reviewer sign-off recorded | [md](worksheets/09-chart-of-accounts.md) · [page](https://claude.ai/artifact/6Q9iL563YDRiBAuGhUh3Ln) |
| 10 | Payment Terms | `account.payment.term` (+ `account.payment.term.line`) | **Bundle 3 of 6.** The tenant's ten terms with their lines, as a worksheet and a *Due Terms* table; Invoices' **text stand-in replaced by the relation** (values carried, then the text field deleted), the Due Date computed from the term, the term taken from the customer or vendor; Contacts gained Customer and Vendor Payment Terms. UI-tested 21/22, 1 fails (the two roll-up rules, built and disabled) — ready for review **Live 14 Dec:** 10 terms, all adding up to 100 %; the two disabled rules cannot be read through the MCP and **no workflow replaced them**; since the evening of 14 Dec a tick *Does not add up to 100%* and a view of that name flag such a term (§4, owner's decision 1) — it still saves. No reviewer sign-off recorded | [md](worksheets/10-payment-terms.md) · [page](https://claude.ai/artifact/VzZUiny24rZc3z5giHCBQp) |
| 11 | Countries | `res.country` | **Bundle 4 of 6.** Odoo's 251 countries with their ISO code, calling code, VAT label and the two address switches; Contacts' **Country text replaced by the relation** (8 contacts carried, then the text field deleted) and its column, quick filter, Kanban field and both address automations re-pointed. UI-tested 22 pass, 1 fixed during the test **Live 14 Dec:** 251 countries, unchanged. No reviewer sign-off recorded | [md](worksheets/11-countries.md) · [page](https://claude.ai/artifact/NrJxWLuMHk74a7MmQ2Ln2k) |
| 12 | States | `res.country.state` | **Bundle 5 of 6.** Odoo's 2 102 states in 74 countries; **Countries** gained the States list Odoo shows at the foot of its form, and Contacts' **State text was replaced by the relation** (eight contacts carried, then the text field deleted), with Odoo's two onchanges as workflows — a state sets its country, a country clears a state that belongs elsewhere. UI-tested 20 pass, 1 not isolated — the one failure, Odoo's unique code per country, was dropped and rebuilt the same day: a duplicate now saves, then loses its key, gains a **Duplicate code** tick and lands in a *Duplicate codes* view **Live 14 Dec:** 2,130 states (2 102 at hand-off), 1 workflow. No reviewer sign-off recorded | [md](worksheets/12-states.md) · [page](https://claude.ai/artifact/4YZTCv7pvz8ejsvfAbtnND) |
| 13 | Taxes | `account.tax` | **Bundle 6 of 6, the last.** Odoo's 35 Malaysian SST taxes, ten active; **Products** gained Sales Taxes and Purchase Taxes, **Chart of Accounts** gained Default Taxes, **Invoice Lines** gained Taxes and Total, and **06's Tax stopped being a seeded figure** — it is now the lines' Total less their Subtotal, and the three tenant documents land on 10 460.32, 1 143.20 and 14 400.00 exactly. Uniqueness reuses bundle 5's key-and-mark pattern on Odoo's five-way constraint. UI-tested 19 pass, 3 fixed during the test, 1 not isolated **Live 14 Dec:** 35 taxes, 3 workflows. No reviewer sign-off recorded | [md](worksheets/13-taxes.md) · [page](https://claude.ai/artifact/AdpMQUQ45hELbqpnKEPDGn) |
| 14 | **CRM — conformance** | nine `crm.*` / `utm.*` models | **Not a hand-off — a check.** Teh Li Wei built nine CRM worksheets by hand (Phase 2's four, plus the Marketing attribution, Sales Teams and CRM Tags bundles). Read against Odoo on 21 Sep after the owner ruled Odoo the only reference, then **re-checked against Odoo's own screens**, which withdrew two findings and added a bigger one: **19 divergences, 5 that matter** — no kanban pipeline (the screen Odoo opens on), an invented `Status` on Leads, Recurring Plans built for a feature the tenant has switched off, Campaigns missing two required relations and sitting in a menu Odoo puts under Link Tracker, and no roles position on any of the nine. Much of the build is sound, including a correction to our own plan: a lead's tags are `crm.tag`, not Contact Tags **Live 14 Dec, re-checked that evening by 25:** 1 and 5 resolved (a kanban by Stage exists; Stages' Sales Teams moved to row 1), 6 partly (two CRM roles with deliberate settings, no members), 14 and 18 changed, the rest stand — table in `25-crm.md` §0. Leads holds 22 records that **no listing returns** (25 §2.3). Its three test records (*Test*, *testtest*, *test campaign*) are still there — owner's decision 18 | [md](worksheets/14-crm-conformance.md) · page: to publish |
| 15 | **UI conformance** | 01–07, the seven core worksheets | **Not a hand-off — a check.** The casimir tenant put side by side with ERP Master on 21 Sep 2026. Lists and forms compared on all seven; **buttons, workflows, creation and updates exercised on all seven**. The workflow itself is sound end to end: a document created in the UI took its defaults, drew its Payment Terms from the contact, took Account and the 10 % tax from the product, computed 1,798.00 / 179.80 / 1,977.80 to the cent, and went Draft → Confirm → Posted → Reset to Draft → Cancel → Reset to Draft with the right button on screen at every step. On 01-05 every rule was tripped, every button pressed and a record created and updated: the three Contacts rules, both address workflows and both `_fields_sync` automations; the three Units validations including *Recursion Detected*; the three Products rules; the variant automations and the archive cascade in both directions; and all five Journals rules with both branches of the draft-entry guard. **Five defects**: four controls stay editable on a posted document, *Auto-post until* shows where Odoo hides it, the Journal picker is unfiltered (which is how MISC/2026/00002 got a Misc prefix), Auto-post is offered on receipts, and the journal abort toast reads an untranslated **中止** **Re-checked 14 Dec** (§7): no defect of §1 is known to be open; 1.1 (two controls) and 1.3's picker need the browser; 1.2 became "hidden everywhere"; the two evidence documents are gone | [md](worksheets/15-ui-conformance.md) · page: to publish |
| 16 | Orders | `sale.order` (+ `sale.order.line`) | Requirements, and the three interaction rules built by script (21 Sep); the rest built by hand. **Live 14 Dec: built and in use** — 47 orders, 136 lines; 28 workflows on Orders and 22 on Order Lines, 3 of them switched off; pricelists, fiscal positions, templates kept on Orders, stock availability, deliveries through Inventory. No UI test or review recorded. Field and workflow detail: [`LIVE-STATE.md`](LIVE-STATE.md) › *Orders in detail* | [md](worksheets/16-orders.md) |
| 17 | Quote Builder | `sale.order.template` · `quotation.document` | An optional bundle, nothing built; Quotation Templates dropped from the plan (21 Sep). **Live 14 Dec: still not built** — templates live on Orders itself (*Is Template*, *Create from Template*, a *Templates* view) | [md](worksheets/17-headers-footers.md) |
| 18 | Sales Reporting | `sale.report` | Requirements only. **Live 14 Dec: not built as planned** — the *Dashboards* group holds seven chart pages instead | [md](worksheets/18-sales-reporting.md) |
| 19 | Incoterms | `account.incoterms` | Built and self-checked 22 Sep, not UI-tested. **Live 14 Dec: as built** — 11 terms; Incoterm on Orders, and on Invoices, now placed on its form | [md](worksheets/19-incoterms.md) |
| 20 | Contact Tags | `res.partner.category` | Built and self-checked 22 Sep, not UI-tested. **Live 14 Dec: as built** — 10 tags; Tags on Contacts | [md](worksheets/20-contact-tags.md) |
| 21 | Order → invoice link | `sale.order` · `account.move` and their lines | Requirements only, 23 Sep. **Live 14 Dec: built** — Invoice Status workflows, the *Create Invoice* button, orders and invoices linked both ways | [md](worksheets/21-order-to-invoice.md) |
| 22 | Demo data | — (the MyTech dataset) | Half A done 23 Sep. **Live 14 Dec: Half B ran** — Contacts 24, Products 26, Orders 47, Invoices 67; a "TEST" search still matches up to 8 Orders and 4 Products | [md](worksheets/22-demo-data.md) |
| 23 | Sales Dashboard | `sale.report`, loosely | Built 23 Sep, UI not verified. **Live 14 Dec:** now *Sales Performance Dashboard*, in the *Dashboards* group; its charts were not re-read | [md](worksheets/23-sales-dashboard.md) |
| 24 | **Purchase** | `purchase.order` (+ `purchase.order.line`) | **Built 14 Dec 2026** through the Nocoly MCP, from Odoo's 19.0 source (no tenant ever had Purchase): Purchase Orders and Purchase Order Lines in a new *Purchase* section; Confirm Order, Create Bill (draft vendor bills in Invoices, one line per line left to bill), Cancel and Set to Draft; Billing Status and To Bill kept by workflows; views *Requests for Quotation* and *Purchase Orders*. **Ten interaction rules, `nullzero` and a Percentage-only Tax rate (with the live fix) added later that evening** through hap-cli (decisions 10–12). **Inventory receipt added the same evening** (owner's go-ahead): a confirmed order makes a Shah Alam receipt with a move per goods line, a cancelled one cancels it, and a done move fills Received Qty. **Tested: 49 pass, 4 fail (a workflow replaced, since deleted; two button conditions, the order rules not reaching a line opened on its own, and a date format — all since fixed), 1 not run (a posted bill, by the owner's choice).** To Bill follows the order's Status and a line takes its Unit and Taxes from the product since late on 14 Dec (decisions 26–27). The owner pressed Validate on a receipt and all four buttons (Create Bill, Set to Draft, Confirm Order, Cancel) in the browser, all passing; a deleted line, a posted bill, a services-only order and the vendor's fiscal position remain. **UI-tested: those five presses by the owner, and a 16-point browser check by Claude in Chrome (rules, dates, the tax in the open form, notices) — all pass.** TEST data to remove after sign-off: six orders, a TEST vendor, four draft bills, three receipts, a TEST product — listed in `CLOSE-OUT-2026-12.md` | [md](worksheets/24-purchase.md) |
| 25 | **CRM — Phase 2** | `crm.lead`, `crm.stage`, `crm.lost.reason` (+ `sale.order.opportunity_id`) | **Built and tested through the API on 14 Dec 2026**, append-only on Teh Li Wei's September build, from Odoo's 19.0 source and the tenant extracts. Re-read live first: *My Pipeline* is already a kanban by Stage, and Won, Lost (with Lost Reason) and Restore exist with Odoo's labels — **tested, not rebuilt**. Added: **Opportunity** on Orders with its reverse **Orders** on Leads (82 → 83 and 31 → 32 controls, nothing else changed, id by id); a **New Quotation** button that makes a quotation for the lead's customer, linked back; a **Pipeline** board of every active lead; and two workflows from Odoo's `write` / `action_unarchive` (a won stage wins the lead, leaving it reopens it; a restored lead drops its lost reason). **Tested: 14 pass, 3 fail (New Quotation v1 linked nothing — fixed; no listing returns any lead, and the CRM roles cannot see the new board — the owner's), 1 not run.** **Found: Leads holds 22 records no listing shows**, and its title field is the *Stage Name* lookup. **Not UI-verified** — no browser; seven browser checks in 25 §6. TEST data to remove: four leads, a customer, two quotations and a lost reason — `CLOSE-OUT-CRM-2026-12.md`. **The owner's decisions ("accept all"), carried out that evening:** title back on Opportunity (Leads still lists nothing — support note drafted), Lost Reason shown on a lost lead, stage buttons and Restore on more views, old *Quotation* off, and a tidy-up (Odoo's stages, 14 sources, 7 sales teams, Archive / Unarchive on five worksheets); 24 tests in all, 19 pass (25 §8) | [md](worksheets/25-crm.md) |
| 26 | **Analytic Accounting** (bundle) | `account.analytic.account`, `account.analytic.line` | **Built and tested through the API on 14 Dec 2026**, late, on the owner's decision to build it now for Phase 6. From Odoo's 19.0 source (no tenant extract). A new *Analytic Accounting* section with **Analytic Accounts** (Plan as a dropdown of Odoo's three plans, Debit / Credit / Balance rolled up from the lines) and **Analytic Lines** (Odoo's *Analytic Items*); two workflows give API-made records the form's defaults; views *Analytic Accounts* (active), *Archived*, *Analytic Items*. One-way relations to Contacts, Units, Variants and Chart of Accounts proved to change nothing there. **Tested: 8 pass.** **Not UI-verified.** Not built: plans as a worksheet, analytic distribution on invoice and order lines, Odoo's two shipped accounts (no seeding). TEST data: two accounts, three lines — `CLOSE-OUT-PHASES-5-6-2026-12.md` | [md](worksheets/26-analytic.md) |
| 27 | **Manufacturing** | `mrp.production`, `mrp.bom`, `mrp.bom.line`, `mrp.routing.workcenter`, `mrp.workcenter` | **Built and tested through the API on 14–15 Dec 2026**, from Odoo's 19.0 source (no tenant extract). New *Manufacturing* section: Manufacturing Orders (WH/MO/, Confirm · Check availability · Produce All · Cancel, a rule fixing the order once confirmed), Bills of Materials with their Components and Operations, Work Centers. Components and the finished product move through **two Inventory transfers per order**, posted by Inventory's own Validate called from the workflows (none of Teh Li Wei's workflows changed); Stock Moves gained two controls, proved id by id. **Tested: 19 — 15 pass, 4 failed and fixed** (a move description, the bill pick, an empty-relation query, the button conditions). **Not UI-verified.** Waiting for the owner: a real Manufacturing operation type for Shah Alam. Not built: work orders, partial production, kits, by-products, valuation at component cost. TEST data: 6 orders, 3 products, a TEST operation type, P00007 and its receipt, 10 transfers — `CLOSE-OUT-PHASES-5-6-2026-12.md` | [md](worksheets/27-manufacturing.md) |
| 28 | **Repair** | `repair.order`, `repair.tags` (+ the parts) | **Built and tested through the API on 15 Dec 2026**, from Odoo's 19.0 source, on Manufacturing's patterns. New *Repair* section: Repair Orders (WH/RO/, Confirm Repair · Start Repair · End Repair · Cancel Repair · Set to Draft), Repair Parts (Add / Remove / Recycle), Repair Tags. Add parts move through one Inventory transfer per order, reserved by Inventory and posted by its Validate; **no existing worksheet changed. Tested: 12, all pass.** **Not UI-verified.** Not built: moving Remove / Recycle parts, the repaired product's own move, Create Quotation. TEST data: 3 orders, 4 parts, 2 transfers — `CLOSE-OUT-PHASES-5-6-2026-12.md` | [md](worksheets/28-repair.md) |
| 29 | **Maintenance** | `maintenance.request`, `maintenance.equipment`, `maintenance.equipment.category`, `maintenance.team` | **Built and tested through the API on 15 Dec 2026**, from Odoo's 19.0 source. New *Maintenance* section: Maintenance Requests (a board by Stage; Stage a dropdown of Odoo's four shipped stages), Equipment, Equipment Categories, Maintenance Teams; workflows for the form's defaults and the close date. **No existing worksheet changed. Tested: 10, all pass.** **Not UI-verified.** Waiting for the owner: a stages worksheet or the dropdown; Odoo's *Internal Maintenance* team. TEST data: a team, a category, an equipment, two requests | [md](worksheets/29-maintenance.md) |
| 30 | **Project** | `project.project`, `project.task`, `project.task.type`, `project.tags` | **Built and tested through the API on 15 Dec 2026**, from Odoo's 19.0 source. New *Project* section: Projects (Timesheets ticked → its own analytic account, made by a workflow), Tasks (a board by Stage, My Tasks, All Tasks; a task takes its project's first stage and customer), Task Stages (shared by the projects they name), Project Tags. **No existing worksheet changed. Tested: 8, all pass.** **Not UI-verified.** Not built: project stages, milestones, sharing, recurrence, dependencies. TEST data: 2 projects, 2 stages, 3 tasks, 2 analytic accounts | [md](worksheets/30-project.md) |
| 31 | **Timesheet** | `account.analytic.line` as a timesheet (`hr_timesheet`) | **Built and tested through the API on 15 Dec 2026**, from Odoo's 19.0 source, on this run's own Analytic Lines, Tasks and Projects: Task, Project and **Employee (a member — no Employees until Phase 7)** on the lines; Timesheets, Allocated Time, Time Spent, Time Remaining on tasks and projects; a workflow books a timesheet on its project's analytic account. **Tested: 9 — 7 pass, 2 failed and fixed** (a trigger condition stored as *and*; a workflow not starting itself again). The first workflow is switched off and renamed *ZZ obsolete*. **Not UI-verified.** Not built: the amount (hourly cost), a Timesheets menu of its own | [md](worksheets/31-timesheet.md) |
| 32 | **Employees** | `hr.employee`, `hr.version`, `hr.department`, `hr.job`, `hr.employee.category`, `hr.work.location`, `hr.contract.type`, `hr.departure.reason`, `hr.payroll.structure.type`, `hr.employee.public` (a view) | **Built and tested through the API on 15 Dec 2026** (Phase 7), from Odoo's 19.0 source. New *Employees* section, 9 worksheets: Employees (Archive with a departure reason, Unarchive; coach follows the manager; job title follows the position), Employee Versions (contract details; the latest started version is the employee's current one, kept nightly), Departments (a new manager takes over the old one's reports; active-employee count), Job Positions (target, forecast), five configuration worksheets; view *Employees (public)*. **Tested: 14 — 11 pass, 3 failed and fixed** (an option written by name; Date comparisons in workflow conditions refused by the server — moved to day numbers). One misbuilt first Archive renamed *ZZ obsolete*, never published. **Not UI-verified.** Not built: Working Schedules (text), a version per job/department change, Odoo's shipped configuration records | [md](worksheets/32-employees.md) |
| 33 | **Time Off** | `hr.leave.type`, `hr.leave.allocation`, `hr.leave`, `hr.leave.accrual.plan`, `hr.leave.accrual.level`, `hr.leave.mandatory.day` | **Built and tested through the API on 15 Dec 2026** (Phase 7), from Odoo's 19.0 source. New *Time Off* section: Time Off (working days Monday–Friday; refused on a mandatory day or beyond the allocation, with Odoo's messages; approval per type: none needed, officer, approver, approver then officer), Allocations (taken / remaining / available by roll-ups; nightly accrual by the plan's milestones, capped), Time Off Types, Accrual Plans with their Milestones subtable, Mandatory Days; Time Off Approver on Employees. **Tested: 20 — 19 pass, 1 failed and fixed** (dates reach a code step empty — counted from day numbers). **Not UI-verified.** Not built: working schedules and public holidays, hours, job-limited mandatory days, carry-over, who may press which button (roles) | [md](worksheets/33-time-off.md) |
| 34 | **Recruitment** | `hr.applicant`, `hr.recruitment.stage`, `hr.applicant.category`, `hr.applicant.refuse.reason`, `hr.recruitment.degree`, `hr.recruitment.source`, `hr.job.platform`, `hr.job` (additions) | **Built and tested through the API on 15 Dec 2026** (Phase 7), from Odoo's 19.0 source (no `hr.candidate` there). New *Recruitment* section: Applicants (board by stage; hired stage → Hire Date and the job's Target − 1; Refuse with a reason, Restore, Create Employee), Stages, Tags, Refuse Reasons, Degrees, Job Boards, Recruitment Sources on the existing CRM Sources; job counts. **Tested: 11, all pass.** **Not UI-verified.** Not built: emails and aliases, job-specific first stage, talent pools, interviews | [md](worksheets/34-recruitment.md) |
| 35 | **Fleet** | `fleet.vehicle`, `fleet.vehicle.model`, `.model.brand`, `.model.category`, `fleet.vehicle.state`, `fleet.vehicle.tag`, `fleet.vehicle.odometer`, `fleet.vehicle.log.contract`, `fleet.vehicle.log.services`, `fleet.service.type`, `fleet.vehicle.assignation.log` | **Built and tested through the API on 15 Dec 2026** (Phase 7), from Odoo's 19.0 source. New *Fleet* section, 11 worksheets: Vehicles (board by state; last odometer from readings; driver changes write Driver History), Models and their configuration, Contracts (expiry +1 year; status from the dates; nightly expiring-soon and expired flags), Services (odometer → reading). **Tested: 11, all pass.** **Not UI-verified.** Not built: contract status buttons, clearing the renewal flags, cost generation, bikes | [md](worksheets/35-fleet.md) |
| 36 | **HR bridges** | `hr_timesheet`, `hr_maintenance`, `hr_fleet`, `project_timesheet_holidays` | **Built and tested through the API on 15 Dec 2026** (Phase 7). Appended (proved): Analytic Lines' **Employee** relation, Hourly Cost, Time Off; Equipment's Used By / Assigned Employee / Assigned Department. Timesheet employee from its user; equipment owner; driver ↔ employee; approved time off → a timesheet line. **Tested: 9 — 8 pass, 1 not run**: the cost workflow (− hours × hourly cost) is built but **not published** — Amount already has a writer (the owner's decision). **Not UI-verified** | [md](worksheets/36-hr-bridges.md) |
| 37 | **Expenses** | `hr.expense` (19.0 has no `hr.expense.sheet`), `expense_manager_id` on `hr.employee`, `can_be_expensed` on `product.template` | **Built and tested through the API on 15 Dec 2026** (Phase 8), from Odoo's 19.0 source. New *Expenses* section: Expenses (category fills taxes, account and cost; Submit to the Expense Approver, approved at once with none; Approve not one's own; Refuse with a reason; Reset not with a posted entry; Post: employee-paid → a Purchase Receipt confirmed by Invoicing's own sub-process, company-paid → a Journal Entry in the payment method's journal, Paid at once; the status follows the entry and its payments — within a minute, and hourly). Expense Approver on Employees, Expenses on Products, view *Expense Categories*. Appended controls proved by comparison. **Tested: 31 — 29 pass, 2 failed and fixed** (an empty query value stops a run; the existing matching starts no other workflow). **Not UI-verified.** Not built: the post wizard, a payment record for company-paid, analytic lines, payment-method default, who may approve (roles) | [md](worksheets/37-expenses.md) |
| 38 | **Bank Statements** | `account.bank.statement`, `account.bank.statement.line` | **Built and tested through the API on 15 Dec 2026** (Phase 8), from Odoo's 19.0 source. Two worksheets at the foot of *Invoicing*: Bank Statements (Reference from the journal and date; Starting Balance from the previous statement of the journal; Computed Balance, Is Complete, Is Valid and Odoo's two Problem messages; a gap flagged and closed on its own; Date follows the latest transaction) and Bank Transactions (a transaction makes its journal entry — bank line and suspense line — posted by Invoicing's own *Confirm one document*; an edit follows into the entry unless reconciled; a deletion cancels the entry through Invoicing's *Cancel one document*). Views *With a Problem*, *To Reconcile*, *Needs Attention*. **No existing control or workflow changed** (proved by comparison). **Tested: 17 — all pass after 3 fixes** (date conditions in a search do not filter; two formula faults; reconciled detection). Delete **not run** (not approved). **Not UI-verified.** Not built: a transaction *is* not an entry (a link instead), foreign currency, the running balance per line, lines between statements | [md](worksheets/38-bank-statements.md) |
| 39 | **Bank Reconciliation** | `account.partial.reconcile`, `account.full.reconcile`, the bank reconciliation of `account.bank.statement.line` | **Built and tested through the API on 15 Dec 2026** (Phase 8), from Odoo's 19.0 source (the widget itself is enterprise). The owner's *Reconciliations* is the partial reconcile, re-used as it is; a full reconcile is the Matching # without P. New *Bank Reconciliation Lines* (one per document, payment or write-off a transaction pays; reads what is open on it) and two buttons on Bank Transactions: **Validate** (counterparts booked in the transaction's entry; documents matched through Invoicing's own *Match a document*, so Payment Status follows and expenses follow their receipts; payments matched directly; a line without an amount takes what is open or what is left, paid in part) and **Unreconcile** (asks first; matches set to 0 with a note, **not deleted**). **No existing control or workflow changed** (proved by comparison). **Tested: 25 — all pass after 3 fixes** (a relation read as text stops a code step; a search cannot read a lookup; *empty* is condition 32); a credit note settled by the bank reads *Reversed* (Invoicing's Match; Odoo: Paid). Customer invoices not used (MyInvois). **Not UI-verified.** Not built: the widget's suggestions and reconcile models, a full-reconcile record, picker filters, refusing an edit of a reconciled amount | [md](worksheets/39-bank-reconciliation.md) |

## Phase 1 · Roles

Set on 16 Sep 2026, at the end of Phase 1 — every worksheet's *Not built now* deferred roles to here. Built by
`build/roles.py`; the ids are in `build/ids.json` under `roles`.

**HAP's five stock roles are renamed to English**, as the house rule asks (`DECISIONS.md`, 15 Sep). Only the label
changed: each keeps its `roleType`, its permission level and its members, and **管理员 → Administrator still holds
Casimir and Teh Li Wei**, unchanged.

| Role | Was | What HAP gives it |
|---|---|---|
| Administrator | 管理员 | Manages every record; **Casimir and Teh Li Wei** |
| Operator | 运营者 | Manages every record |
| Developer | 开发者 | Manages its own records |
| Member | 成员 | Sees every record, manages its own |
| Read-only | 只读 | Sees every record |

**Four business roles were added, one per Odoo accounting group.** Each carries a rule per worksheet; the Odoo
group it stands for is written in its description, checked against
`addons/account/security/account_security.xml` in this checkout. **None of them has a member** — who belongs in
which role is the owner's call, and the two people above stay app administrators as they were.

| Role | Odoo group (and Odoo's own name for it) | Contacts | Countries | States | Units & Packagings | Products | Product Variants | Product Categories | Chart of Accounts | **Taxes** | Payment Terms | Payment Term Lines | Journals | Invoices | Invoice Lines |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Accounting Administrator | `account.group_account_manager` — *Administrator*, plus `base.group_allow_export` | full | view | full | full | full | full | full | full | **full** | full | full | full | full | full |
| Accountant | `account.group_account_user` — *Show Full Accounting Features* | view · add · edit | view | view · add · edit | view | view | view | view | view | **view** | view | view | view · add · edit | view · add · edit | view · add · edit |
| Invoicing | `account.group_account_invoice` — *Invoicing* | view · add · edit | view | view · add · edit | view | view | view | view | view | **view** | view | view | **view** | view · add · edit | view · add · edit |
| Accounting Read-only | `account.group_account_readonly` — *Show Accounting Features - Readonly* | view | view | view | view | view | view | view | view | **view** | view | view | view | view | view |

Read the three words as HAP stores them, per worksheet:

| | Read | Edit | Delete | + Record | Export |
|---|---|---|---|---|---|
| **full** | every record | every record | every record | yes | Accounting Administrator only |
| **view · add · edit** | every record | every record | — | yes | — |
| **view** | every record | — | — | no | — |

**The matrix was checked in the app on 18 Sep 2026.** HAP can show the app as any role without giving that role
a member — **Select Role**, at the foot of the sidebar — and every cell that matters was read that way. What it
showed: a worksheet a role only *views* has **no + Record**; a **relation picker offers no + Record** either, which
is what keeps an Invoicing user from inventing a country; a field hidden from a role **leaves out its table column
as well as its form field**; and **a tab whose every field is hidden disappears with them** — a contact's
*Invoicing* tab for Invoicing and Accounting Read-only, a product's and a category's *Accounting* tab for
Invoicing. Accounting Read-only does see a journal's accounts, where Invoicing does not, which is the line Odoo
draws with `account.group_account_readonly`. One caution for whoever repeats this: **while a role is being
debugged the same account's API is restricted too**, so leave the role before running any build script.

**States goes the other way (18 Sep 2026), and for the same reason.** Odoo puts `res.country.state` behind **`base.group_partner_manager`** — a contact manager — with all four rights, where `res.country` needs a settings administrator; its own Fed. States list even carries a *New* button where the Countries list does not. So States gets each role's **Contacts** cell: Accountant and Invoicing may add and edit a state, Accounting Read-only may not, and delete stays with Accounting Administrator. Seen on screen with role debugging: as *Invoicing*, States offers **+ Record** and Countries does not.

**Countries is the one worksheet Accounting Administrator does not own (18 Sep 2026).** Odoo's own access list reads `res.country` to everyone and writes it from `base.group_system` alone — the settings administrator, which none of the four accounting groups stands for — and Odoo's Countries list ships with New and Delete switched off. So all four business roles have **view**, and only the app **Administrator** creates, edits or deletes a country (`DECISIONS.md`, 18 Sep). `res.country.state` is not the same: there `group_partner_manager` has all four rights, so the States bundle will not inherit this.

**Chart of Accounts added the first per-field hiding (17 Sep 2026).** Odoo shows account fields only to some
accounting groups, and a HAP role can hide a single field, so the roles now do the same: **Invoicing** does not see
Journals' five accounts, Products' and Product Categories' Income and Expense Account, or Invoice Lines' Account
(Odoo's `groups="account.group_account_readonly"`), and neither **Invoicing** nor **Accounting Read-only** sees a
contact's Account Receivable and Account Payable (`groups="account.group_account_user"`). The tabs those fields leave
empty for a role are hidden with them. Chart of Accounts itself is written by Accounting Administrator alone, as
Odoo's access list has it.

**Only Accounting Administrator may delete**, as the owner asked. Journals is the one cell where Invoicing and
Accountant differ: Odoo's `group_account_invoice` "cannot see accounting related stuff", so an Invoicing user
reads journals and does not change them.

**Exporting is Accounting Administrator's alone.** Odoo keeps exporting behind a group of its own,
`base.group_allow_export`, granted deliberately and *not* implied by an accounting level — so the other three
roles having no export is faithful to Odoo, not an oversight. It is written into Accounting Administrator's own
description beside the accounting group, so nobody has to come back here to find out why.

Three things a reviewer should know:

- **Everything else is at hap-cli's defaults**, the same for all four roles: no view sharing, no import, no batch
  operations, no record sharing, no printing, no record log; record discussion and attachment download on. The
  table above speaks to read, add, edit and delete; export was set deliberately, and nothing else was guessed at.
- **The record scope is what restricts, not the field list.** A fine-grained role reads every field and every
  view back as allowed; "view" is enforced by the record's edit scope being none. So a read-only user sees the
  whole form, greyed.
- **`hap app role list` still prints 管理员 · 运营者 · 开发者.** That command is HAP's V3 endpoint, which
  substitutes its own built-in label for the three typed roles whatever the stored name is. The app's own Roles
  page reads the stored name — checked in the browser on 16 Sep 2026, and it lists **Administrator · Operator ·
  Developer** under *System* and **Member · Read-only** with the four business roles under *Custom*, with
  Casimir and Teh Li Wei on Administrator. `~/.hap-venv/bin/python nocoly/build/roles.py show` prints both
  spellings.

One more thing to know if you read the app log: renaming one of the three typed roles is recorded there as
`编辑了应用基础信息` and `Modified App name "ERP Master" to "ERP Master" and updated App icon`. That is HAP's
boilerplate for saving the app record — the name is the same on both sides, no icon was sent, and the app's name,
icon and colour were read back unchanged. Nothing about the app itself was touched.

## Odoo words and HAP words

| Odoo | HAP / Nocoly |
|---|---|
| model, e.g. `res.partner` | worksheet |
| field | field (a "control"); its alias is the Odoo field name |
| many2one / one2many | Relation field, single / multiple; a two-way Relation shows the reverse side too |
| form view, notebook page | form, tab |
| list, kanban, search filters | table view, gallery view, quick filters and view filters |
| `invisible` / `required` attributes, onchange | interaction rules |
| constraints | validation rules |
| action buttons (⚙ Actions, header buttons) | custom action buttons |
| computed fields, `_fields_sync`, automated actions | formulas, lookups and workflows |
| archive | an Active checkbox with Archive / Unarchive buttons |
