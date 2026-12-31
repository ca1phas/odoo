# Nocoly — building Odoo's apps from the ground up

We are rebuilding Odoo's apps, worksheet by worksheet, inside one Nocoly HAP app, **EMS** — first named ERP Master,
then CRM odoo (https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9). The reference was the company's
Odoo, casimir.odoo.com (Odoo saas~19.4), until its trial expired on 22 Sep 2026; its extracts are in `reference/`.
This directory sits inside a checkout of Odoo 19 Community on purpose: the source is where Odoo's behaviour is read
from.

## Start here

| You are | Read |
|---|---|
| **Asking what exists** | [`LIVE-STATE.md`](LIVE-STATE.md) — every worksheet, its records and workflows, read from the app on 14 Dec 2026, and Orders and Invoices field by field |
| **Reviewing a worksheet** | [`REVIEWING.md`](REVIEWING.md) — access, how to review, and the status of every hand-off, 01–23 |
| **Building or changing one** | [`BUILDING.md`](BUILDING.md) — setup, the per-worksheet loop, conventions, HAP traps. The scripts in `build/` refuse the app under its current name; see below |
| **Asking what works and what does not** | [`USER-FLOW-TEST-2026-12.md`](USER-FLOW-TEST-2026-12.md) — the test of 24–25 Dec 2026, job by job, with the state of every repair; the page with filters is [`artifacts/ems-user-flow-test/index.html`](artifacts/ems-user-flow-test/index.html) (download it, then open it) |
| **Asking what is not built yet** | [`NOT-BUILT-2026-12-29.md`](NOT-BUILT-2026-12-29.md) — what Odoo 19 has and EMS does not, module by module, with a column for the owner's decision; the open faults; what nobody has started |
| **A list, a total or a run that leaves out records** (over 50 groups, over 100 or 1,000 records) | [`HAP-LIMITS-2026-12-29.md`](HAP-LIMITS-2026-12-29.md) — the limits of HAP that EMS meets today, where, whose module it is, and how to get around each |
| **Working on the Point of Sale** | [`pos/README.md`](pos/README.md) — the plans, the user guides, the till's script and the plug-in's source |
| **Giving the app, or a part of it, to a customer** | [`TRANSFER-TO-CUSTOMER.md`](TRANSFER-TO-CUSTOMER.md) — what must be changed in the copy first, for all modules: who is told when a workflow fails, other places that name one of us, keys, own screens (27 Dec 2026) |
| **Which records of your module must never be deleted** (every module owner, please fill in) | [`RECORDS-TO-KEEP.md`](RECORDS-TO-KEEP.md) — records that a function cannot work without, for example the stages of CRM; and how to lock them (29 Dec 2026) |
| **Asking why** | [`DECISIONS.md`](DECISIONS.md) — every decision, with its reason and who made it |
| **Starting now (Nov 2026)** | [`NEXT-STEPS.md`](NEXT-STEPS.md) — the plan from here, and a prompt that walks your AI through this hand-over; [`REFERENCES.md`](REFERENCES.md) — the local Odoo 20 and the online instance that replace casimir.odoo.com; [`tools/odoo20-local/`](tools/odoo20-local/) — set up the local Odoo 20 |
| **Rebuilding an Odoo module** | [`BUILD-RULES.md`](BUILD-RULES.md) — the rules of the Odoo Replica (AI) programme: plan first, native first, laid-out forms, every step tested in the UI, nothing of Odoo cut silently, and when a module is done |
| **Building beside other people or AI sessions** | [`PARALLEL-BUILD.md`](PARALLEL-BUILD.md) — owners, claims, naming, the register scan; [`MODULES.md`](MODULES.md) — who owns which module; [`CLAIMS.md`](CLAIMS.md) — who is writing what now, and the open requests to each module (24–25 Dec 2026) |
| **Working on, or with, Inventory** | [`INVENTORY-2026-12-16.md`](INVENTORY-2026-12-16.md) — what it does today, what the other modules need to know, speed, where it differs from Odoo on purpose, and what is not built (31 Dec 2026). Couriers, batches by carrier and tours: [`COURIERS-2026-12-31.md`](COURIERS-2026-12-31.md) |
| **Asking what Inventory lacks compared with Odoo 19** | [`inventory-vs-odoo19/README.md`](inventory-vs-odoo19/README.md) — every menu, setting, field, button, print and message of Odoo's Inventory, the paid parts too: same, different, missing or in another module, with the test that shows it and what to do; what a new company sets up; what is found by its name (28 Dec 2026) |
| **Catching up on the app as it is** | [`STATE-2026-11-24.md`](STATE-2026-11-24.md) — the app, this repo and its branches on 24 Nov 2026; [`REVIEW-2026-11-24.md`](REVIEW-2026-11-24.md) — what to keep, what to add, how to re-review; [`TRAPS-HAP-CLI-0.9.md`](TRAPS-HAP-CLI-0.9.md) — traps found since hap-cli 0.8.31 (drafts) |

```
LIVE-STATE.md     what the app holds, read live on 14 Dec 2026
worksheets/       one hand-off per worksheet (01–23): requirements, build, test results — the Sep 2026 work
reference/        read-only extracts of each Odoo model from casimir.odoo.com (saas~19.4), taken before it expired
build/            the scripts that build each worksheet with the hap CLI, and ids.json
print-templates/  the three Word quotation/order templates; quotation_order_template.docx is the one uploaded (22 Sep 2026)
artifacts/        published pages: worksheet review pages, the demo-readiness tracker, and the original plans
tools/            bootstrap, the Odoo extract snippet, and the checks behind the plan
plan/             phases.json — the original plan, machine-readable
analysis/         the one-off scripts behind the figures in the plan pages
data/             their output, the casimir-*.json extracts the seed steps read, and demo.json, the demo dataset
sources/          page sources the two ground-up plan pages are built from
```

## Where the build stands

Well past Phase 1. On 14 Dec 2026 the app held **93 worksheets and 447 workflows**: Sales, Invoicing with
accounting and MyInvois e-invoicing, Inventory and Point of Sale are built and carry working data; Purchase was built
that day and holds only test orders; CRM was finished that evening, though no listing shows its leads. Overnight, 14–15 Dec,
**Phases 5–6 were built and tested through the API**: Analytic Accounting (built first, for timesheets), Manufacturing,
Repair, Maintenance, Project and Timesheet — 18 worksheets and 33 workflows, holding only TEST records; the app then held
**111 worksheets and 490 workflows** ([`CLOSE-OUT-PHASES-5-6-2026-12.md`](CLOSE-OUT-PHASES-5-6-2026-12.md)). Early on 15 Dec **Phase 7, Human Resources, was built and tested through the API**: Employees, Time Off, Recruitment and Fleet, then bridges into Timesheet, Maintenance and Fleet — 33 worksheets and 45 workflows (one left unpublished for the owner), TEST records only; the app then held 144 worksheets and 535 workflows, and after the close-out 540; with the obsolete workflows since deleted on the owner's word, **144 worksheets and 535 workflows** ([`CLOSE-OUT-PHASE-7-2026-12.md`](CLOSE-OUT-PHASE-7-2026-12.md)). Later on 15 Dec **Phase 8, Finance, was built and tested through the API**: Expenses, Bank Statements and Bank Reconciliation — 4 worksheets and 26 workflows, TEST records only; the app then held 148 worksheets and 562 workflows ([`CLOSE-OUT-PHASE-8-2026-12.md`](CLOSE-OUT-PHASE-8-2026-12.md)); on 18 Dec, after other administrators' Inventory work, 146 worksheets and 585 workflows; that evening the **workflow clean-up** deleted 8 unused ones on the owner's word and listed 31 more for the owner ([`WORKFLOW-CLEANUP-2026-12.md`](WORKFLOW-CLEANUP-2026-12.md)), leaving 579; on the owner's decision 20 of the 31 went the same evening, leaving 146 worksheets and 560 workflows (all published) with 11 for the owner; by 21:51 other administrators' work had made it **149 worksheets and 577 workflows** (573 published). Phases 9–11 are not started. Most of it was built in the browser after Sep 2026 by other administrators, and this directory's hand-offs and
build scripts cover only the Sep work. What exists is in [`LIVE-STATE.md`](LIVE-STATE.md); every hand-off, 01–39,
is listed with its state in the **Status** table in [`REVIEWING.md`](REVIEWING.md).

| Menu section | Worksheets | Workflows | Records | State, 14–15 Dec 2026 |
|---|---:|---:|---:|---|
| Sales | 2 | 50 | 183 | Built and in use — 47 orders; Invoice and Delivery Status computed by workflows |
| Purchase | 2 | 18 | 13 | Built and tested 14 Dec — RFQs and purchase orders, a receipt into Inventory on Confirm Order, a vendor bill into Invoices from Create Bill, ten form rules; browser check passes. Only test orders so far (6 orders, 7 lines) |
| Invoicing | 19 | 105 | 766 | Built and in use — invoices, payments, journal items, reconciliation, accounting reports, MyInvois |
| Inventory | 26 | 130 | 1,995 | Built with working stock data; daily reservation, replenishment and report jobs. 19 workflows closed |
| Point of Sale | 16 | 41 | 78 | Built, lightly exercised — 4 sessions, 15 orders |
| Contacts · Products | 13 | 36 | 3,696 | Built; countries and states seeded; Pricelists has no price rules |
| CRM · Activities | 14 | 34 | 117 | Finished through the API 14 Dec (`worksheets/25-crm.md`) — the pipeline board, Won / Lost / Restore, New Quotation linked to Orders' new *Opportunity*; the owner's decisions and a configuration tidy-up carried out that evening. **Leads holds 22 records (4 TEST) that no listing shows** — a browser check decides whether the boards are empty. 4 workflows closed |
| Analytic Accounting | 2 | 4 | 12 | Built and tested 14–15 Dec (`worksheets/26-analytic.md`, `31-timesheet.md`) — accounts with debit, credit and balance; analytic lines that are also timesheets. TEST records only; its switched-off workflow deleted 15 Dec |
| Manufacturing | 5 | 12 | 12 | Built and tested 14–15 Dec (`27-manufacturing.md`) — bills of materials, orders that consume and produce through Inventory transfers, work centers, operations. No real operation type yet; TEST records only |
| Repair | 3 | 13 | 7 | Built and tested 15 Dec (`28-repair.md`) — repair orders whose added parts leave stock through an Inventory transfer. TEST records only |
| Maintenance | 4 | 2 | 5 | Built and tested 15 Dec (`29-maintenance.md`) — equipment, teams, requests on a board by stage. TEST records only |
| Project | 4 | 2 | 7 | Built and tested 15 Dec (`30-project.md`, `31-timesheet.md`) — projects with their own analytic account, tasks on a board by stage, time spent from timesheets. TEST records only |
| Employees | 9 | 11 | 19 | Built and tested 15 Dec (`32-employees.md`) — employees with versions (contract details), departments, job positions, archive with a departure reason; a public view. TEST records only |
| Time Off | 6 | 21 | 48 | Built and tested 15 Dec (`33-time-off.md`) — requests counted Monday–Friday, refused over the allocation or on a mandatory day, approved per type; allocations with remaining days; nightly accrual. TEST records only |
| Recruitment | 7 | 6 | 10 | Built and tested 15 Dec (`34-recruitment.md`) — applicants on a board by stage, hire, refuse, create the employee; sources on CRM's. TEST records only |
| Fleet | 11 | 11 | 16 | Built and tested 15 Dec (`35-fleet.md`, `36-hr-bridges.md`) — vehicles, models, odometer, contracts with nightly expiry, services, driver history; drivers as employees. TEST records only |
| Expenses | 1 | 8 (+1 schedule, +2 sub-processes, one of them a closed copy; +5 on Employees, Products, Invoices, Payments) | 4 | Built and tested 15 Dec (`37-expenses.md`) — expenses submitted, approved, posted as a receipt to the employee or a company-paid entry, and followed to Paid. TEST records only |
| Bank Statements · Bank Reconciliation (in Invoicing) | 3 | 6 (+4 sub-processes) | 34 | Built and tested 15 Dec (`38-bank-statements.md`, `39-bank-reconciliation.md`) — statements with starting and ending balances; a transaction makes and posts its journal entry; Validate matches it to bills, invoices, payments and expenses (full, partial, several, write-off), Unreconcile undoes it. TEST records only |

Workflows as of 19:30 app time, 14 Dec 2026, CRM as of 22:18, Phases 5–6 as of 00:57 on 15 Dec; records from the morning read, Purchase and CRM from the evening, Phases 5–6 counted from their TEST records. The other 40
workflows are sub-processes and schedules with no worksheet of their own; the Dashboards group holds
seven chart pages and the POS terminal worksheet.

**The build scripts refuse the app today.** `build/hap.py` accepts only the names *ERP Master* and *CRM odoo*, so
every guarded step stops on **EMS**. Leave it that way until a script has been re-read against the live app: most of
what the scripts touch has been changed by hand since Sep 2026.

## Background: the original plan

Published 14 Sep 2026 and derived from this checkout at `7bbce824`. Where it differs from `DECISIONS.md` — notably,
it planned one HAP app per Odoo app — the decisions win. **It is history now:** the app was built past it, out of
its phase order — Inventory and Point of Sale stood before CRM was finished (14 Dec 2026) — so read it for the reasoning,
not as the schedule.

| | |
|---|---|
| Ground-up plan (interactive) | `artifacts/ground-up-build.html` · https://claude.ai/artifact/4nVCuuiwYdskSqNe4JwK8E — carries the live status of 15 Dec 2026 |
| Chinese version | `artifacts/ground-up-build.zh.html` · https://claude.ai/artifact/LqHorcQ9MVhgEnuQ8Fyqur — carries the live status of 15 Dec 2026 |
| Brownfield alternative | `artifacts/expansion-map.html` · https://claude.ai/artifact/M5eX6JHpiWgznmXsMKxTrG — analysis of 14 Sep 2026, with its status of 15 Dec 2026 |

The three pages were republished from these files on 14 Dec 2026, and again on 15 Dec 2026 (about 01:02 app time) with the
status of Phases 4 and 6, by `edit_version` replacing only the changed text; the earlier links were private to another account
and no longer open. They are private to their owner until shared from each page on claude.ai.

Eleven phases. Phase 1 builds the seven worksheets nothing else can exist without; the other ten are Odoo's own app
groups, added whole — **233 worksheets, ~38 weeks at 40 h/week**. `plan/phases.json` carries every worksheet, its Odoo
model, its dependencies and the hours model behind the estimate.

### Why one app at a time works

Odoo's apps do not reference each other. Verify it yourself:

```bash
grep -rniE '\b(stock\.|mrp\.|purchase\.)' addons/sale/models/ | wc -l   # 0
python3 nocoly/tools/manifest_graph.py                                  # 190 bridges, 49%
```

Of 391 business modules, **190 are bridges** — `auto_install` modules that depend on two apps and exist only to join
them. A bridge adds fields through `_inherit` and defines no models of its own: `sale_stock` appends 13 fields to
Orders and 14 to Order Lines without touching a line of `sale`. The Nocoly equivalent is an **append-only bridge
pack**: fields added to existing worksheets with `hap worksheet add-fields`, never a full control round-trip.

### Core is seven worksheets, not sixty

A worksheet is core only if Odoo enforces it with `required=True` from a model that is itself core, or the concept is
unrepresentable without it:

```bash
python3 nocoly/tools/verify_core.py
```

**Core**: Contacts · Units & Packagings · Products · Product Variants · Journals · Invoices · Invoice Lines. Everything
else in the foundation — Taxes, Chart of Accounts, Product Categories, Payment Terms, Payments, Activity Types — is an
optional bundle. Two findings the check produced that are easy to get wrong:

- **`account.tax.country_id` is `required=True`** → Taxes cannot stand without Countries.
- **`account.move.currency_id` is `required=True`** → Multi-currency is the one bundle Odoo genuinely requires. It
  stays optional only because a Nocoly Currency control carries its own code.

Nocoly already *is* several things Odoo has to model as tables — `res.users` → Member fields, `res.groups` → roles,
`mail.message` → record discussion, `ir.attachment` → the Attachment field. Don't build those.

### Rules that hold in every phase

1. A worksheet is finished when its Relations are wired — HAP will happily let you point a Relation at a worksheet
   that does not exist yet.
2. An app's worksheets relate down into Phase 1, never sideways into another app except through a named bridge pack
   built after both apps stand.
3. A bridge pack is its own deliverable: one file per pair naming the fields it appends and the invariants it must not
   break.
4. Every phase ends seeded and read back. Several HAP writes return success and store nothing.

## Reproducing the analysis

Run from the repository root. Python 3, no dependencies.

```bash
python3 nocoly/analysis/extract.py          # parse all 662 __manifest__.py → data/manifests.json
python3 nocoly/analysis/connections.py      # per-app requires / connects-to → data/connections.json
python3 nocoly/analysis/fundamentals.py     # which modules reference each model → data/refs.json
python3 nocoly/analysis/verify_bundles.py   # evidence that each optional bundle really is optional
python3 nocoly/analysis/timeline3.py        # the hours model → data/hours.json
python3 nocoly/analysis/gen_svg.py          # expansion map's connectivity ring → data/net.svg
python3 nocoly/analysis/gen_bricks.py       # expansion map's build diagram → data/bricks.svg
```

The other scripts in `analysis/` print a table and write nothing. Re-run on 15 Sep 2026, `connections.json`,
`hours.json` and `refs.json` came back with the same content, and both SVGs match the ones embedded in
`expansion-map.html` byte for byte. Three data files have no generator left — `edges.json`, `matrix.json` and
`apps_slim.json` came from scratch scripts that were not kept.

## Rebuilding a plan page

The two ground-up pages were concatenated from `sources/`. **The Chinese page still rebuilds byte for byte; the English one
does not** — `artifacts/ground-up-build.html` has been edited in place since (status of 21 Sep, then 14 Dec 2026), so
running the first recipe below would overwrite it with an older page. Edit the English page in place:

```bash
cd nocoly
cat sources/head3.html sources/gbody1.html sources/gbody2.html > artifacts/ground-up-build.html
printf '<script>\n' >> artifacts/ground-up-build.html
cat sources/walldata.js sources/wall.js >> artifacts/ground-up-build.html
printf '</script>\n' >> artifacts/ground-up-build.html
```

Same for `ground-up-build.zh.html` with the `-zh` sources. `expansion-map.html` has no sources; edit it in place.

**The published pages carry five head lines the repo files lack** — the doctype, `<html lang>`, charset, viewport, and a
second `claude:search` description after `<title>`. Put them back when republishing, or the live page loses them; the
14 Dec 2026 republish rebuilt the previous live file byte for byte from the committed file plus those lines before
publishing.

## Related

The brownfield tooling — `lib/` helpers, the existing Sales app's captured ids, the parity trackers — lives in
`ca1phas/nocoly-odoo-sales`. That repo assumes the Sales app `3e596740-d096-42cd-b948-0b62a0220927`, which has since been deleted (Nocoly answered
"Application deleted" on 14 Dec 2026); this directory assumes nothing about it.
