# CONTEXT — Phase 8 (Finance) run, 15 Dec 2026 — **read this first to resume**

**Now (26 Dec 2026, night): the user-flow test has nothing left, and all custom buttons follow one plan; nothing is half done.**
- *User-flow test of 24–25 Dec* (191 jobs, 11 modules): all 233 findings are repaired, built or were already done; the last 14 jobs were finished on the night of 25 Dec
  (`USER-FLOW-TEST-2026-12.md` › *The last 14 jobs*). Every changed object and the way back: `artifacts/ems-user-flow-test/repairs.json`.
- *Custom buttons*: a colour with a meaning, an icon and a place for each, menus on 14 worksheets (`worksheets/45-buttons.md`); `build/buttons.py check` looks for new ones.
  Five hidden leftovers are deleted (26 Dec, 02:07); two stay hidden because ten workflows run through theirs.
- *Operation Deck*: sixteen Odoo-like pages, Point of Sale included; source and guide in `deck/README.md`.
- *Roles*: all 30 set after `worksheets/44-role-plan.md`, new role *CEO*, tested as seven roles. No members were added: who gets which role is
  Travis's decision, and a role limits a person only once they are no administrator.
- *Dates*: DD/MM/YYYY and hh:mm:ss AM/PM in English everywhere (`DATE-FORMATS-2026-12.md`); `build/date_formats.py check` looks for new ones.
- Done 27 Dec 2026: the Chinese language pack (zh_hans) has every text that users see; 1,235 added, 80 corrected (`worksheets/43-language-pack.md` §9). Texts made after that need the same step again: `applang.py` `export` · `plan` · `write` · `check`.
  Chinese (`worksheets/43-language-pack.md` › 8; `build/applang.py plan` lists them).

**Decisions of Travis on 25 Dec, 15:10 to 16:40:** the missing features are built in the live app, rights of roles included; the
tests go on although the workflow runs of the month are nearly used up, more are added when needed; *Inventory - Lot/Serial from
name* respects "existing lots only"; the new version of the Point of Sale page is shown as soon as it is tested; *Member* no longer
opens the dashboard with invoice totals; the records `TEST UAT …` stay until Teh Li Wei has tested again, then they are archived, not
deleted.

**Round 2 (21 Dec 2026, from 17:00 app time) — in progress.** The user's seven asks (TEST-RUN › *Round 2*; plan approved:
every design choice as recommended, choice 15 — the Leads ticket — drafted only). **Done:** A (test data kept; the two
truly unused workflows deleted, 601 → 599; 13 module roles and 7 extended, the user in all 20 — `worksheets/40-module-roles.md`,
`build/roles_modules.py`, browser preview R20–R32 all pass) and E (#1, #2, #5, #9, #10, #14, #15 draft, #16; #6/7/11/13
kept), browser F22 pass; page updated to 1797850354-5404 (logs p102–p104). **Next:** B FIFO (code step tested offline in the
session scratchpad `fifo/fifo_code.js` — Odoo 19's `_run_fifo` stack method, no per-receipt write-back) and Perpetual (at
invoicing), E #3, #8, #12; C F07-1; D the six features. E #4 waits for real bank details. **Never make an API change while a
role preview runs** — *Select Role* changes the API's rights too.

**Latest work (19–21 Dec 2026): the whole-app browser test run is finished, Phase 8 of it included** — on the user's word
of 20 Dec (approve all, fix the findings once left for the owners, finish what was not done). Fixes, tests, how the items
once still open were closed (F03-3's rule on a parent location fixed; P4-3's Average Cost (AVCO) built and tested later on
21 Dec; F07-1 kept; F16's Lead Rotting Alert passed on 22 Dec, 11:39:17: its notice read in the message centre, p115), the TEST QA records
and the run's mistakes are in `TEST-RUN-2026-12.md`; the step-by-step log is the *EMS test plan* artifact (log p01–p101).
**Every one of the log's 361 failed steps is resolved and remarked** — `artifacts/ems-test-plan/resolutions.json`, built by
the run's scratch `resolve.py` (manual reviews keyed by step, matched by text for the newest logs). The page was rebuilt on
21 Dec afternoon in the NOCOLY brand: a module map (how the 20 modules link, each link with the flows that tested it), a
page per module, and tabs for Flows, Fixes, Failed steps and Plan; each failed step shows its remark, its rerun and both
screenshots. Its template lived only in the session's scratchpad, so edit `artifacts/ems-test-plan/index.html` in place, then run the brand skill's `font_assets.py embed-html`
and `validate-html` on it (the Inter font is embedded between `nocoly-fonts` markers). Its `summary.json` is built from
TEST-RUN's tables by `artifacts/ems-test-plan/build_summary.py`. From 10:20 app time on 21 Dec the account's HAP interface is in Traditional
Chinese (not changed by the run).

**Phase 8 is finished** (15:15 app time, 15 Dec 2026). What waits for the owner is `CLOSE-OUT-PHASE-8-2026-12.md` ›
*Decisions for me*; act on it only on the owner's word.

**The brief (owner, 15 Dec 2026, 11:18 AM):** build all of Phase 8 in EMS `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9` (org Nocoly),
one module at a time, each built, tested and checkpointed before the next: **1 Expenses · 2 Bank Statements · 3 Bank
Reconciliation**. Odoo facts from the 19.0 source (`addons/hr_expense`; `addons/account/models/account_bank_statement.py`,
`account_bank_statement_line.py`, `account_partial_reconcile.py`, `account_full_reconcile.py`, `account_payment.py`,
`account_move.py`). Hand-offs `worksheets/37-expenses.md`, `38-bank-statements.md`, `39-bank-reconciliation.md`.
The existing accounting workflows (Invoices, Payments, Reconciliations, Journal Items) are other administrators': never
edit, re-save, rename or switch one off — call their sub-processes (*Book one document*, *Match a document*) from a
sub-process step in a new workflow. Checkpoint per module: LIVE-STATE *<Module> in detail* + header counts, REVIEWING
row, ids.json, this file, commit + push to `travis/status_updated` and `19.0` after fetch + merge of both.
Finish: README *Where the build stands*, CLAUDE.md index, DECISIONS, the three pages (LIVE set gets expense and bankst;
status box: Phase 8 built, Phases 9–11 not started, live counts), `CLOSE-OUT-PHASE-8-2026-12.md` (Done · Decisions for
me · TEST records to delete) and a table per module.
**Pre-approved:** reads; new sections / worksheets / controls / views / buttons / rules / workflows for the three modules;
append-only controls on Employees, Products, Product Variants, Contacts, Journals, Invoices, Invoice Lines, Journal
Items, Payments, Reconciliations, Chart of Accounts, Taxes, Analytic Accounts, Analytic Lines (proved before/after);
TEST records, and the TEST invoices, entries, payments and reconciliations they need.
**Not approved:** deleting anything, changing existing controls or workflows, role members or permissions, non-TEST data,
messages / emails / e-invoices (no MyInvois, not even for TEST records), any app but EMS.

**Tooling this run:** hap-cli in `~/.hap-venv` (`hap auth login nocoly --token <placeholder> --profile nocoly`; every
command with `--profile nocoly`). Scratchpad scripts (not committed, gone in a new session): `rawsave.py` (a node's
field list saved raw, keeps `isClear`), `scanwf.py` (a workflow's nodes, conditions and writes), `ignempty.py`
(`ignoreEmpty` 1 on a query condition), `btnview.py` (re-save a button with `isAllView` 1), `cmpws.py` + `sumws.py`
(controls before/after), `count.py` (worksheets and workflows from the saved MCP answers).

## Progress

| # | Module | State | Note |
|---|---|---|---|
| 1 | Expenses | **Done 12:40 (15 Dec)** — 1 worksheet, 5 buttons, 16 workflows (15 published, 1 closed ZZ obsolete copy), 5 views + Products' *Expense Categories*, 2 appended controls (Employees *Expense Approver*, Products *Expenses*); 31 tests (29 pass, 2 failed and fixed) | `worksheets/37-expenses.md` |
| 2 | Bank Statements | **Done 13:34 (15 Dec)** — 2 worksheets in Invoicing (Bank Statements, Bank Transactions), 4 workflows (all published; 1 sub-process), 5 views; no existing control changed; 17 tests, all pass after 3 fixes | `worksheets/38-bank-statements.md` |
| 3 | Bank Reconciliation | **Done 14:58 (15 Dec)** — 1 worksheet in Invoicing (Bank Reconciliation Lines), 2 buttons on Bank Transactions (Validate, Unreconcile), 6 workflows (all published; 3 sub-processes), 1 view; 2 controls appended to Phase 8's own Bank Transactions; no existing control changed; 25 tests, all pass after 3 fixes | `worksheets/39-bank-reconciliation.md` |
| — | Finish | **Done 15:15 (15 Dec)** — README, CLAUDE.md index, DECISIONS (*Phase 8 — Finance*); pages republished at their links (English `1797318472-3253`, Chinese `1797318473-3c28` — still rebuilds byte for byte from `sources/`, Expansion Map `1797318493-6e7c`); `CLOSE-OUT-PHASE-8-2026-12.md` (Done · 16 Decisions for me · TEST records to delete · a table per module) | `CLOSE-OUT-PHASE-8-2026-12.md` |

Counts after Bank Reconciliation (live, 14:58): **148 worksheets · 562 workflows (535 published, 27 closed)** — +1 · +6
from this module and 1 Inventory sub-process another administrator made at 14:49.
Counts after Bank Statements (live, 13:34): **147 worksheets · 555 workflows (528 published, 27 closed)**. After
Expenses (12:40): 145 · 551 (524 published, 27 closed). Before Phase 8: 144 · 535 (509 published, 26 closed).

## Rules learned this run (all in `37-expenses.md` §7) — follow them

- **Whether a workflow's writes start other workflows is the writer's process setting** `triggerType` (0 all, 1 only
  the listed ones, 2 none). *Match a document* 1 (only the payment link), *Book* 2, *Confirm one document* 1 (MyInvois),
  *Book one payment* 2, *Unreconcile* 2. So a document posted or matched by them never starts a workflow on Invoices:
  follow the result from the caller (a wait step, then a re-read), or from an hourly sync.
- **A query step with an empty condition value stops the run** — set `ignoreEmpty` 1, then branch on the source first.
- **hap-cli `save-action` drops a clear write** — save raw with `isClear`.
- **MCP sub-process step: `use_existing` fails on a published target, `copy` is broken** — create, then point the
  step with `hap workflow node save <wf> <node> --type 16 -c '{"subProcessId": …}'`.
- **MCP buttons are created with `isAllView` 0** — re-save each with `isAllView` 1, compare every other key.
- **Date conditions in a search step are dropped** (it then finds every record) — compare a number key instead: a
  `dateDiff` step from 2000-01-01 (it counts both ends) × 100000 + a sequence (`38-bank-statements.md` §7).
- **"Record ID is not" in a search must be `conditionId` 10**; the MCP stores 2, which excludes nothing.
- **A checkbox function formula needs a bare boolean** (`IF(x,1,0)` stores 0); a relation inside a function formula is
  unreliable (use a stored lookup); a text formula with an apostrophe or `ROUND` inside `CONCAT` computed empty.
- Owner workflows used as sub-processes so far: *Confirm one document* `6aed2a4a25c83a31540eb6aa`, *A journal
  entry's Total* `6b18d41d37de72479d8a1a09`, *Cancel one document* `6b16c493406cffbe8aedefcd`.
- TEST records take the real sequence numbers (BILL/2026/00004–11, RBILL/2026/00001, BNK1/2026/00001–15,
  PBNK1/2026/00012–13).
- **A relation read as text in a code step stops the run** (*他表字段配置异常 null*) when its target's title is, or is built from, a lookup (Product Variants, Journal Items; P4-4); **a search cannot read a lookup**;
  **"relation is empty" in a search is conditionId 32** (not 7) — `39-bank-reconciliation.md` §7.
- **Match a document** `6b16255b9f49f7a967bc502a` (*with*, *item*, *mode* match/follow) is called with `executeType` 2,
  copied from the owner's own call in *Unreconcile* `6b163204406cffbe8ae0a8f7`. It cannot match a payment's item.
- **MyInvois** sends on a posted customer invoice or customer credit note: test with vendor bills only.

## Open decisions (for the close-out)

- Roles: who submits, approves and posts expenses; who reconciles the bank; and who belongs in them.
- The expense journal and accounts (Purchases BILL, 660600 today); tax accounts (taxes have none, so tax lines go to the
  expense account as Odoo does).
- Placement of the row-9999 controls (Employees *Expense Approver*, Products *Expenses*, and Phase 8's later appends).
- Following *Match a document*: ask its owner to add the expense workflow to its `processIds`, or keep the hourly sync.
- Analytic lines from expenses; the payment-method default; the draft entry left after a reset.
- The real bank journals and their opening balances; delete the TEST statements before the first real BNK1 statement
  (they would be its "previous statement").
- The reverse list *Statements* on Invoices (a two-way Journal Entry relation) — not added, it writes to Invoices.
- Bank Transactions' unused hidden *Date day* — may be deleted.
- Bank reconciliation: Unreconcile detaches rather than deletes; no full-reconcile record; a credit note settled by the
  bank reads *Reversed* and Last Payment Date is not set (Invoicing's Match); Amount Due on payment and bank entries
  (Invoicing's formula); a reconciled transaction's amount can still be edited; the unused *ZZ obsolete – Account key*;
  filters for the Document and Payment pickers; reconcile models.
- Browser checks of every button and view.

---

# CONTEXT — Phase 7 close-out decisions, 15 Dec 2026 — **read this first to resume**

**The owner (15 Dec 2026): "accept all recommendations, publish the cost workflow"** — the recommendations of
`CLOSE-OUT-PHASE-7-2026-12.md` › *Decisions for me*. Carried out 15 Dec 2026, each read back and recorded (DECISIONS › *Phase 7 close-out decisions*, the hand-off it
touches, LIVE-STATE, ids.json):

| # | Decision | Done | State |
|---|---|---|---|
| 1 | Publish the timesheet cost workflow `6b203c8c9f49f7a9670037ec` | published; TEST TS1 4 h × 50 → −200.00, TS2 2 h → −100.00 | **Done** |
| 5 | Seed Odoo's shipped configuration, all but the 67 manufacturers | 49 records in 11 worksheets, every field read back | **Done** — two stages now share sequence 0 (*New*, *TEST Recruit 34 - New*) until the TEST records go |
| 6 | Sections after Project | already there (Project, Employees, Time Off, Recruitment, Fleet are the last five) | **Done, no change** |
| 7 | Rename Analytic Lines' member *Employee* to *User*; Employee on Maintenance Requests | append `6b207a76a62994a5e39a5f6c`, 13 → 14, Employees untouched | **Done**: append; the member renamed **Timesheet User** (owner: "Accept your recommendations") — *User* was taken by `user_id` |
| 9 | Contract Cancel / Renew; the vehicle's flags | buttons Cancel / Renew + workflows; *Contracts: the vehicle's renewal flags* `6b207acda7d279fdd1c23dda` | **Done**, 4/4 tests |
| 8 | Time-off timesheet on the **company**; remove lines | Companies + Internal Project / Time Off Task (50 → 52); project *Internal*, task *Time Off*; new workflows `6b207c88a7d279fdd1c24930` (add) and `6b207ca0a7d279fdd1c24a33` (remove); old `6b203c94406cffbe8aa94a66` and the type's own two fields **deleted** 15 Dec 2026 on the owner's word ("delete the obsolete workflow and the two hidden fields") — workflow and both fields to the recycle bins, no other use found | **Done**, 3/3 steps |
| 3 | Approve by the Time Off Approver, Validate by Notify HR | second condition group on 4 buttons; the 4 lookups made **stored** (a display-only lookup never matches) | **Done**, 8/8 tests |
| 2 · 4 | Roles | HR Officer, Employee, Time Off Officer, Recruiter, Fleet Manager — **no members** | **Done**, each sees exactly its worksheets |
| 10 · 11 | Browser checks; delete TEST records **after** the checks | the owner's | — |

---|---|---|---|
| 1 | Publish the timesheet cost workflow `6b203c8c9f49f7a9670037ec` | publish; API test on TEST timesheet `TS1` (Alice, cost 50, 3 h → −150) | to do |
| 5 | Seed Odoo's shipped configuration, all but the 67 manufacturers | departure reasons, employment types, work locations (address = the company's partner), structure types, recruitment stages, refuse reasons, degrees, applicant tags, job boards, vehicle states, service types | to do |
| 6 | Sections after Project | sort Employees, Time Off, Recruitment, Fleet right after Project | to do |
| 7 | Rename Analytic Lines' member *Employee* `6b201dbae65be97d248389b3` to *User*; add an Employee relation to Maintenance Requests | pinned save of the name only; append | to do |
| 9 | Contract Cancel / Renew buttons; clear a vehicle's flags when renewed | new buttons + workflows on Contracts | to do |
| 8 | Time-off timesheet project / task on the **company**; remove lines on refusal | append Internal Project / Time Off Task to Companies; seed project *Internal* + task *Time Off*; set on the company; time-off workflow reads the company; new workflow removes the request's lines on refuse / cancel | to do |
| 3 | Approve only by the employee's Time Off Approver, Validate only by the type's Notify HR; a Time Off Officer role | button conditions (user-self on the lookups) on Time Off and Allocations | to do |
| 2 · 4 | Roles: HR Officer (all HR), Employee (Employees (public) view, own time off), Time Off Officer, Recruiter, Fleet Manager; hourly cost and Employee Versions hidden from all but HR | create roles, **no members** (the owner chooses) | to do |
| 10 · 11 | Browser checks; delete TEST records **after** the checks | the owner's; not now | — |

---

# CONTEXT — Phase 7 (Human Resources) run, 15 Dec 2026 — **read this first to resume**

**The brief (owner, 14 Dec 2026, evening):** build all of Phase 7 in EMS `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9` (org Nocoly),
one module at a time, each built, tested and checkpointed before the next: **1 Employees · 2 Time Off · 3 Recruitment ·
4 Fleet · 5 Bridges** (hr_timesheet: a NEW Employee relation on Analytic Lines + a NEW amount workflow; hr_maintenance:
Employee, Department, used by on Equipment; hr_fleet: driver's employee on Vehicles, vehicles + private car plate on
Employees; project_timesheet_holidays: approved time off → timesheet lines, only as a NEW workflow). Odoo facts from the
19.0 source (`addons/hr`, `hr_hourly_cost`, `hr_holidays`, `hr_recruitment`, `fleet`, the bridges). Hand-offs
`worksheets/32-employees.md` … `36-hr-bridges.md`. Checkpoint per module: LIVE-STATE *<Module> in detail* + header counts,
REVIEWING row, ids.json, this file, commit + push to `travis/status_updated` and `19.0` after fetch + merge of both.
Finish: README *Where the build stands*, CLAUDE.md index, DECISIONS, the three pages (English `1ea5448f-…` edit
`artifacts/ground-up-build.html`; Chinese `a09bb196-…` from `sources/gbody1-zh.html` + `wall-zh.js`; Expansion Map
`a29cdebd-…`; LIVE set gets hr, timeoff, recruit, fleet; status box: Phase 7 built, the timesheet's employee is a real
employee), then `CLOSE-OUT-PHASE-7-2026-12.md` (Done · Decisions for me · TEST records to delete) and a table per module.
**Pre-approved:** reads; new sections / worksheets / controls / views / buttons / rules / workflows for the four modules;
append-only controls on Contacts, Companies, Sources, Analytic Lines, Analytic Accounts, Projects, Tasks, Equipment,
Maintenance Teams, Products (proved before/after); TEST records (a TEST employee's member: any existing member, read only).
**Not approved:** deleting anything, changing existing controls or workflows, role members or permissions, non-TEST data
(Odoo's shipped stages, types, reasons are NOT seeded — collected for the owner), messages / emails / invitations.

**Tooling this run:** hap-cli 0.9.24 in `~/.hap-venv` (`pip install hap-cli`; `hap auth login nocoly --token <placeholder>
--profile nocoly`; `hap app select <EMS id>`). Scratchpad scripts (not committed): `sumws.py` (controls one per line),
`snap.py save|diff`, `rec.py new|get|set` (records through hap-cli, `--no-defaults --ignore-rules`), `addids.py <spec>`
(ids.json, new keys only), `rollfilter.py` (a roll-up filtered to ticked records, pinned save), `cond_ver.py`.
Odoo specs extracted by two research agents into the scratchpad (`spec-hr-timeoff.md`, `spec-recruit-fleet.md`) —
**gone in a new session**; re-read the source if needed.

## Progress

| # | Module | State | Note |
|---|---|---|---|
| 1 | Employees | **Done 02:10 (15 Dec)** — 9 worksheets, 11 workflows, 14 tests (11 pass, 3 fixed) | `worksheets/32-employees.md` |
| 2 | Time Off | **Done 02:36** — 6 worksheets, 14 workflows (7 run by buttons), 20 tests (19 pass, 1 fixed) | `worksheets/33-time-off.md` |
| 3 | Recruitment | **Done 02:45** — 7 worksheets, 6 workflows, 11 tests pass | `worksheets/34-recruitment.md` |
| 4 | Fleet | **Done 02:58** — 11 worksheets, 9 workflows (2 of them sub-processes), 11 tests pass | `worksheets/35-fleet.md` |
| 5 | Bridges | **Done 03:12** — 6 appended controls, 5 workflows (1 unpublished), 9 tests (8 pass, 1 not run) | `worksheets/36-hr-bridges.md` |
| — | Finish | **Done 03:25** — README, CLAUDE.md, DECISIONS; pages republished (English `1797289865-00bf`, Chinese `1797289887-209a`, Expansion Map `1797289896-ef35`); `CLOSE-OUT-PHASE-7-2026-12.md` | Next: the owner's decisions; browser checks; deleting TEST records |

## Rules learned this run (all in `32-employees.md` §7) — follow them

- **Every node gets `prevNode`** (inside a path: the path alias).
- **Relations in workflow writes: `{kind: "field", node, fieldId: "rowid"}`**, never `{kind: "record"}`.
- **Options: write the key**, not the name. **Sorts: re-save with `controlType`** (`save-search --sorts`).
- **Never compare a Date (type 15) field in a workflow condition** — the run dies with `NumberFormatException`. Use a
  `dateDiff` compute step (days) and compare the number, or store a day number in a Number field.
- **hap-cli `save-search --condition` plain form stores relation "is" as 9 (broken)**; send the stored form with
  `conditionId 33` and every condition.
- **Dates never reach a code step** (empty text): feed day numbers from `dateDiff` steps (which count both ends: base 1999-12-31).
- **A query filter `{and: [a, {or: [b, c]}]}` is stored as `(a) or (b and c)`** — write `or` of full `and` groups.
- **MCP button conditions in an OR group are stored as AND** — `fixbtn.py` sets `spliceType` 2.
- Button form fields required: `writeControls[].type = 3` via `create-custom-action --btn-id --config` round trip.

## Open decisions (for the close-out)

- Seeding Odoo's shipped HR configuration (departure reasons, employment types, work locations, structure types).
- Roles for HR: who sees hourly cost, wages, versions, private fields (a view hides only in itself).
- Placement of the Employees section (foot of the menu).

---

# CONTEXT — Phases 5–6 run, 14 Dec 2026 (late) — **read this first to resume**

**The brief (owner, 14 Dec 2026):** finish Phase 5 (Manufacturing, Repair, Maintenance) and build Phase 6 (Project,
Timesheet) in EMS `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9` (org Nocoly), Analytic Accounting first. Order: 1 Analytic
Accounting · 2 Manufacturing · 3 Repair · 4 Maintenance · 5 Project · 6 Timesheet, each finished, tested and
checkpointed (`worksheets/NN-*.md`, LIVE-STATE *<Module> in detail* + header counts, REVIEWING row, ids.json, this file,
commit + push to `travis/status_updated` and `19.0` after fetch + merge) before the next. Core models first, the rest
under *Not built now*. Timesheet: no Employees worksheet — the member field is the employee (a difference). Finish:
README *Where the build stands*, CLAUDE.md index, DECISIONS, the three pages (English plan `1ea5448f-…`, Chinese plan
`a09bb196-…`, Expansion Map `a29cdebd-…`; LIVE set in the wall script gets anaacc, analine, mrp, maint, repair,
project, timesheet), then `CLOSE-OUT-PHASES-5-6-2026-12.md` (Done · Decisions for me · TEST records to delete).
**Pre-approved:** reads; new sections, worksheets, controls, views, buttons, rules, workflows for the six modules;
append-only controls on existing worksheets (proved before/after); TEST records incl. TEST stock moves and posting
TEST stock. **Not approved:** deleting anything, changing existing controls or workflows, role members or
permissions, seeding non-TEST data, other apps.

**Tooling this run:** hap-cli 0.9.24 installed into `~/.hap-venv` (`pip install hap-cli`), logged in with
`hap auth login nocoly --token <placeholder> --profile nocoly` (the proxy injects the credential). One-off scripts in
the session scratchpad, not committed: `sumws.py` (a worksheet's controls, one line each), `snap.py save|diff <tag>
<ws>…` (control signatures before/after, `common.control_signature`), `rec.py <ws> <row>…` (a record, compactly),
`addids.py` (ids.json, new keys only).

## Progress

| # | Module | State | Note |
|---|---|---|---|
| 1 | Analytic Accounting | **Done 23:25** — built, 8 tests pass, docs written | `worksheets/26-analytic.md` |
| 2 | Manufacturing | **Done 00:20 (15 Dec)** — built, 19 tests (15 pass, 4 failed and fixed), docs written | `worksheets/27-manufacturing.md` |
| 3 | Repair | **Done 00:35 (15 Dec)** — built, 12 tests pass, docs written | `worksheets/28-repair.md` |
| 4 | Maintenance | **Done 00:42 (15 Dec)** — built, 10 tests pass, docs written | `worksheets/29-maintenance.md` |
| 5 | Project | **Done 00:48 (15 Dec)** — built, 8 tests pass, docs written | `worksheets/30-project.md` |
| 6 | Timesheet | **Done 00:57 (15 Dec)** — built, 9 tests (7 pass, 2 fixed), docs written; was: | plan: append to my Analytic Lines: Project, Task (two-way → Tasks › Timesheets), Employee (member); Tasks/Projects: Allocated Time, Time Spent roll-ups; workflow: a timesheet takes its task's project and the project's analytic account; views Timesheets / My Timesheets |

## How stock is moved (for Manufacturing and Repair) — found this run

- Shah Alam (`WH`) has **no internal or manufacturing operation type**, and Operation Types' *Type of Operation* offers
  only Receipt, Delivery, Internal Transfer, Dropship. A Manufacturing type (record or option) is non-TEST data or a
  change to an existing control — **the owner's**. So a manufacturing order carries its own **Operation Type**
  (Odoo's `picking_type_id`), and the tests use a TEST operation type.
- Location **Production** (usage Production) exists. Transfer requires Operation Type, Source and Destination.
- Transfer's buttons are all-view, so `hap worksheet record run-action` can press **Validate** and **Check
  Availability** on a TEST transfer. Teh Li Wei's POS sub-process *A till delivery or return is validated at once*
  `6b10e8bf37de72479dccc18e` **calls the Transfer Validate button workflow `6ac5a9a7a7d67805999c1b2e` as a
  sub-process** (`specialNode.subProcessId`) — the way to validate from a workflow without editing his.

## Finish — done 15 Dec 2026, about 01:10 app time

- `CLOSE-OUT-PHASES-5-6-2026-12.md` written: Done per module with ids, nine *Decisions for me*, 79 TEST records to delete
  (plus the move lines, stock and ledger rows Inventory wrote for WH/IN/00392 and WH/TESTMO/00389–00400), a table per module.
- README *Where the build stands* (five new section rows, 111 · 490), CLAUDE.md index (26–31, the sub-process pattern,
  the new close-out), DECISIONS (section header fixed; the plan pages' phase numbers recorded).
- The three pages republished at their links by `edit_version` (only the changed text): English `1797267720-533c`,
  Chinese `1797267755-4fb2` (rebuilt from `sources/` first, byte for byte), Expansion Map `1797267777-c388`. Live view:
  108 of 234 plan worksheets (was 73), no degraded brick; no script error in a headless render.
- **Next:** nothing in this brief. The owner's answers to the close-out's decisions; browser checks; deleting TEST records.

**Phase numbers:** the brief and `plan/phases.json` say Phase 5 for Manufacturing, Repair and Maintenance; the plan pages,
renumbered by another chat on 14 Dec, show them in Phase 4 *Inventory & Manufacturing*. Both are recorded, neither changed.

## Patterns proved in Manufacturing (27 › Found while building) — reuse them

- Call Inventory's workflows as sub-processes: `callsub.py <process> <after_node> <select_node> <sub_id> <name> [executeType] [fromTrigger]`
  (Validate `6ac5a9a7a7d67805999c1b2e` type 3; reserve `6ac628f6f43c1c6efbfc45cd` type 2 fromTrigger 1; Cancel Transfer
  `6ac5b022acc2cad9b0352570` type 3). `waitrun.sh <process> <title>` waits for a run; `audit.py <process>` lists conditions.
- Query conditions: `rowid` = a relation field, or relation = a node's `rowid`. Never relation = relation field.
  Branch on an empty relation before querying by it. A text field must not be written from a relation in a template.
- Buttons: after `create_custom_actions`, re-save conditions with `fixbtn.py` (type 2, one value each, OR); add the
  buttons to views with `create_view` › `actions.detailActions`; test them with `hap workflow trigger <button wf> -s <row>`.
- TEST stock: a TEST purchase order (TEST vendor `c8ab9ba0-…`) → Requested action "Confirm Order" → its receipt →
  `hap worksheet record run-action <Transfer> -b Validate --row-ids <receipt> -y` (about 2 minutes).
- TEST operation type `ee9fca6f-da38-4787-b2f7-88e18d9274ca` (WH/Stock → WH/Stock, WH/TESTMO/); location Production
  `b9867f5a-0378-4ebe-a0fe-a2a76c5d3e14`, WH/Stock `d7233fc4-bf8f-4a10-b156-5cb6b1f00d70`. TEST variants: stool
  `bccd60ca-…`, leg `a506bdda-…` (2 in stock), seat `e9595f63-…` (6 in stock).

## Open decisions (collected for the close-out)

- A real **Manufacturing operation type** for Shah Alam (and a *Manufacturing* option on *Type of Operation*); likewise **Repair** (WH/RO/).
- Buttons: `fixbtn.py` now also sets `showType` 2 (a button made without a condition is stored always-on). Guard a workflow whose first steps look up a relation with `guard.py`.

- Placement of the new sections (all appended at the foot of the menu).
- Roles: every new worksheet sits at HAP's default for every role.
- Seeding: Odoo's shipped analytic accounts (*Time Off*, *Operating Costs*) not seeded; nor Maintenance's *Internal Maintenance* team; Maintenance Stage is a dropdown.

---

# Earlier: CONTEXT of the Purchase run, 14 Dec 2026

> **SUPERSEDED on 14 Dec 2026 — do not work from this file.** Everything below was finished and folded into the
> lasting docs: Part A into `LIVE-STATE.md` › *Phase 1 re-checked live*, `worksheets/15-ui-conformance.md` §7 and
> `REVIEWING.md` › *Phase 1 close-out*; Part B and the tooling facts into `worksheets/24-purchase.md`; the decisions
> into `DECISIONS.md` › *Purchase*; what waits for the owner into `CLOSE-OUT-2026-12.md`. Some plans below changed
> while building (the lines workflow `6b1fa9ce…` was rebuilt as `6b1fb644…`; the shared sub-process could not be
> reused). Kept, not deleted, as the record of the interrupted run.

Written when the cloud session ran out of resources mid-run. **Read this first in the next session.** It holds
everything learned and built so far; nothing below is in the other docs yet.

## The run being continued

The owner's brief (14 Dec 2026), in short: **Part A** close Phase 1 (re-check 15's five defects and Payment Terms'
two disabled rules live, list TEST records from hand-offs 01–23, read the four accounting roles, write the result
into `worksheets/15-ui-conformance.md` (dated "Re-checked" section), `REVIEWING.md` (Status rows 01–15 + a short
"Phase 1 close-out" section above the table) and `LIVE-STATE.md`). **Part B** build Purchase in EMS
(`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org Nocoly) with the **Nocoly MCP only**, test on TEST records, then
record in `worksheets/24-purchase.md`, `LIVE-STATE.md` ("Purchase in detail"), `REVIEWING.md` (row 24),
`DECISIONS.md`, CLAUDE.md index. **Finish**: commit/push to `travis/status_updated` and fast-forward `19.0`
(merge 19.0 in first if it moved, never force), then write `nocoly/CLOSE-OUT-2026-12.md` with "Done",
"Decisions for me" (numbered, options + recommendation; must include Payment Terms' 100% check, members for the
four accounting roles, deleting TEST records, reviewer sign-off on 01–13, the four unbuilt bundles) and
"TEST records to delete". Pre-approved: reads; new Purchase worksheets/controls/views/rules/buttons/workflows;
TEST records; append-only controls on existing worksheets with before/after proof. **Not approved**: deleting
anything, role members, role permissions, other apps.

**Tooling facts found this run:** no hap CLI in the container. The Nocoly MCP has **no business-rule tool** (cannot
read or create rules). `trigger_workflow` **cannot run a button (custom_action) workflow** ("text must not be
null"). `create_worksheet` cannot set relation picker filters, roll-up filters or `nullzero` (formulas store
`nullzero "0"`). Form defaults (static, relation, now, currentUser) **do not apply to API-created records**.
`update_worksheet` refuses a type change ("不允许修改字段类型") without saving anything.

## Part A — done (live, read-only); still to be written into 15 / REVIEWING / LIVE-STATE

**A1 defects (15-ui-conformance)** — rules are not readable through the MCP, so 1.1 is only partly re-checkable.
- 1.1 Four controls editable on a posted document: rule not readable. Auto-post (`6aa9f847e54d2a34fa4dfef8`) and
  Auto-post until (`…f9`) are now **hidden for everyone** (field permission), so two of the four never show.
  Delivery Address (`6aa9f848805aef703286517a`) and Delivery Date (`6aa920d74a73a3142152e696`): rule state
  unknown → browser check.
- 1.2 Auto-post until at At Date: **changed** — the field is hidden outright. Defect gone; it is now hidden where
  Odoo shows it (Monthly/Quarterly/Yearly).
- 1.4 Auto-post on receipts: **changed** — Auto-post hidden on every type; moot.
- 1.3 Journal picker unfiltered: **changed — built** by someone since 21 Sep: the Journal relation
  (`6aa9f848805aef703286517c`) filters Journals' hidden formula *Journal type name* (`6ab517d0e54d2a34fa4ebbd7`,
  `CONCAT(Type,"")`) equal to Invoices' hidden formula *Journal kind* (`6ab517d57d58b0f449559348`: Customer
  Invoice / Credit Note / Sales Receipt → Sales; Vendor Bill / Credit Note / Purchase Receipt → Purchase; else
  Miscellaneous) **and** Active = 1; plus a default journal by worksheet query (also closes gap 5). The "pair of
  text bridges" 15 §1.3 called the only shape. Browser-side, not UI-verified here. Evidence documents:
  MISC/2026/00002 **no longer exists**; INV/2026/00004 is now a posted Customer Invoice on Sales (demo data).
- 6.6 中止 toast: **still fixed**. Journals *Archive* workflow `6aa9db3116473257ad4c471e`, published v6, last
  changed 21 Sep 2026: roll-up of draft entries → branch Yes: notice "Cannot archive this journal" / No: archive.
  No abort node. 6.7 (green "Operation completed" on a refusal) remains, structural.
- Payment Terms' two disabled rules (`6aab8a2be54d2a34fa4e28c2` 100 %, `6aab8a2cbd43f55762c7281a` single line):
  not readable through the MCP. **No workflow replaced them** — Payment Terms has only Archive/Unarchive (17 Sep),
  Payment Term Lines none. Roll-ups Percent total (`6aab89a6e54d2a34fa4e28ac`) and Line count (`…ad`) still
  present, hidden. Data check: all 10 terms read Percent total 100.000000; the one early-discount term
  (2/7 Net 30) has one line; no term created after 17 Sep 2026.

**A2 TEST records** — keyword "TEST" returns 0 on Contacts, Units, Journals, Invoices, Invoice Lines, Product
Categories, Chart of Accounts, Payment Terms, Payment Term Lines, Countries, States, Taxes, Order Lines,
Incoterms, Contact Tags, Payments, Leads, Pricelists (search proven working: "Selangor" on States = 1).
**No TEST record left by hand-offs 01–23** — the demo reseed (22) removed them, INV/2026/00011 included.
Matches not from hand-offs (owner's call, not ours): 4 Products by Teh Li Wei, 7–8 Oct 2026 (Inventory QA):
QA TEST-INV TRACK-UI-20261008 SERIAL-SKU `17fc6c38-7c32-451f-87b3-813eb2cbdbc2` · … LOT-SKU
`d48a8008-14e3-4c52-8465-308536af830a` · QA TEST-INV TRACK-ENABLED-20261007 SERIAL-SKU
`64e7cce7-1f3d-4194-88dd-471e1a7835be` (archived) · … LOT-SKU `83cfeb81-fbde-4351-9d8d-9f5e9d8ac899` (archived);
their 4 variants `d8ef1719-adf4-43f7-a02d-fb52d97a39bb`, `2fd3cd84-16bd-4089-8f0c-91aa1986d397`,
`c20b992d-d59e-453c-8112-8d94d7deb7f1`, `1449e289-dca1-4554-8bc8-75ecaf5d8f2e`; 8 Orders (S00119–S00137, Teh, Nov–Dec)
and 21 Transfers match only through related records, no TEST text of their own.

**A3 roles** (`get_role_details`; none of the four has a member; scopes 100 all · 20 own · 0 none):
- Designed cells match REVIEWING on the Sep worksheets (Orders, Order Lines, Contacts, Contact Tags, Countries,
  States, Products, Product Variants, Units, Product Categories, Chart of Accounts, Taxes, Journals, Payment
  Terms, Payment Term Lines, Invoices, Invoice Lines, Incoterms).
- Set deliberately later by someone: Companies (Admin edits, no delete, 38 fields read-only; others view),
  Country Groups (like States), MSIC Codes, Pricelists and Price Rules (view for all, Admin too), Fiscal Positions
  / Accounts, Payment Methods, Payment Method Lines (Accountant edits), MyInvois Documents (Admin/Accountant/
  Invoicing edit, no add, no delete), Payments (like Invoices), Journal Items (Accountant edits; **Invoicing at the
  default "own"**), Reconciliations (Admin full, others view), Accounting Reports (Accountant add/edit; **Read-only
  add/edit**; Invoicing default), Report Lines (view; Invoicing default), Valuation Adjustments (Admin view; others
  default), POS Configs (Admin/Accountant/Invoicing view; Read-only default).
- **HAP default — own records, add, delete own, export — for all four roles on 56 worksheets**: POS System, Leads +
  7 CRM config, all 26 Inventory, 6 Activities, 15 POS. Contradicts "only Accounting Administrator deletes and
  exports". Changing it needs the owner (role permissions not approved).
- Hidden fields: Invoicing — Contacts 3 (Account Receivable, Account Payable, their tab), Products 3 and Product
  Categories 3 (Income/Expense Account, Accounting tab), Chart of Accounts 7 (Journal Items, Debit, Credit, Balance,
  Opening Debit/Credit/Balance), Journals 5 accounts, Invoices 2 (Items subtable, Journal Items tab), Invoice Lines 1
  (Account). Accounting Read-only — Contacts 3. Custom pages: Admin 1 of 11 enabled, others 0.
- `get_role_list` shows four system roles 管理员 (5 members: Casimir, Teh Li Wei, Oscar Wong, Nocoly Test, Travis),
  运营者, 开发者, Member (Nocoly Test); **只读 / Read-only no longer exists**.

## Part B — Purchase, built so far (live)

Odoo source read: `addons/purchase/models/purchase_order.py`, `purchase_order_line.py`, `views/purchase_views.xml`.
States draft RFQ · sent RFQ Sent · to approve · purchase Purchase Order · cancel Cancelled; sequence prefix **P**
(name given at create); buttons Confirm Order (draft/sent), Cancel (not locked; refused when a bill is not draft or
cancelled: "Unable to cancel purchase order(s): %s. You must first cancel their related vendor bills."), Set to Draft
(cancel); Confirm refuses "Some order lines are missing a product, you need to correct them before going further.";
billing status no / to invoice / invoiced from `qty_to_invoice` (goods: received − billed, default policy
`receive`; services: ordered − billed); `action_create_invoice` makes an `in_invoice` with partner, payment term,
fiscal position, `invoice_origin` = PO name, `narration` = note, one bill line per PO line (quantity =
`qty_to_invoice`, price, discount, taxes, `purchase_line_id`), sections carried only before a billed line.

| What | Id |
|---|---|
| Section **Purchase** | `6b1fa86eaf1ecb19308211b1` (appended at the end of the menu; not moved) |
| **Purchase Orders** (`purchase_order`) | `6b1fa8816833155b66a6260a`, view All `6b1fa8816833155b66a6260e` |
| Order Reference (AutoNumber "P"+5, title) | `6b1fa881a62994a5e39a2c20` |
| Status (read-only) | `6b1fa881a62994a5e39a2c21` — RFQ `471bb0aa-7888-41a0-b7db-724e16ecf9f4` · RFQ Sent `a81da702-5b16-4874-8ff9-69cc6da89aeb` · To Approve `be6cad1e-61f6-47a0-82f4-15bce413470c` · Purchase Order `0a9b5b45-1744-4211-b0e2-084338acd1d6` · Cancelled `c96f9a65-04af-4134-b7ae-fb294fad0202` |
| Vendor* → Contacts (one-way) | `6b1fa881a62994a5e39a2c22` |
| Vendor Reference · Order Deadline* · Expected Arrival · Confirmation Date · Buyer | `…2c24` · `…2c25` · `…2c26` · `…2c27` · `…2c28` |
| Payment Terms · Fiscal Position · Incoterm (one-way; form defaults from the vendor) | `…2c29` · `…2c2b` · `…2c2d` |
| Source · Billing Status (read-only) · Terms and Conditions | `…2c2f` · `…2c30` (Nothing to Bill `1029312e-7868-47ae-9040-87c7f3df74aa` · Waiting Bills `e4503163-fbf4-4c15-a2b1-1a7e44216f2d` · Fully Billed `2d1515c2-ddbc-4426-b364-1d8a3d5dea80`) · `…2c31` |
| **Order Lines** (relation, inline table, paired with the lines' Order Reference) | `6b1fa8d9a62994a5e39a2c83` |
| ZZ obsolete – Order Lines (unlinked subtable, hidden; the MCP cannot pair a subtable — not deleted) | `6b1fa8c2e65be97d24836fb8` |
| Untaxed Amount (roll-up Σ Subtotal) · Total (roll-up Σ Total) · Taxes (formula) | `6b1fa92e6833155b66a62666` · `6b1fa92e6833155b66a62667` · `6b1fa932050e3b2a11d0b8eb` |
| Bills → Invoices (two-way, read-only) · Bill Count (roll-up) | `6b1fa949a62994a5e39a2cb9` · `6b1fa9597b41a95eb722a705` |
| Requested action (hidden text; buttons write it, workflows act on it) | `6b1fa9b6a62994a5e39a2cd6` |
| **Invoices: Purchase Orders** (the appended reverse, single, row 9999 — owner places it) | `6b1fa949a62994a5e39a2cba` |
| **Purchase Order Lines** (`purchase_order_line`, hidden from menu) | `6b1fa8ada62994a5e39a2c66` |
| Order Reference* · Sequence · Display Type* · Product (→ Variants, one-way) · Description (title) | `6b1fa8d9a62994a5e39a2c82` · `6b1fa8ae6833155b66a6261a` · `…261b` (Product `47ed5696-840a-4396-98c4-61a270944020` · Section `ed92914b-f399-4af2-9401-3c11c881926d` · Subsection `80be7933-8d9f-4910-be31-d19241fef352` · Note `8c71095d-58ec-4edc-8325-d403b01e0e67`) · `…261c` · `…2619` |
| Quantity · Unit · Unit Price · Discount (%) · Taxes (→ Taxes, one-way, multi) | `…261e` · `…261f` · `…2621` · `…2622` · `…2623` |
| Received Qty · Billed Qty (read-only) · To Bill (read-only, workflow-kept) | `…2625` · `…2626` · `…2627` |
| Tax rate (hidden roll-up Σ tax Amount, unfiltered) · Product Type (hidden lookup) | `6b1fa8b77b41a95eb722a6cf` · `6b1fa8b77b41a95eb722a6d0` |
| Subtotal · Total `cROUND(Subtotal×(1+rate/100),2)` · Tax | `6b1fa8b77b41a95eb722a6d1` · `6b1fa8baa62994a5e39a2c71` · `6b1fa8be050e3b2a11d0b8d1` |
| Buttons (custom actions → their workflows) | Confirm Order `6b1fa991050e3b2a11d0b90c` → `6b1fa991a7d279fdd1b02596` · Create Bill `6b1fa9917b41a95eb722a70c` → `6b1fa991406cffbe8aa21ec9` · Cancel `6b1fa991050e3b2a11d0b90e` → `6b1fa9917550ca82e614b9e0` · Set to Draft `6b1fa9917b41a95eb722a70e` → `6b1fa9917550ca82e614b9e7` |
| Set to Draft workflow — **published v1**: one node, Status = RFQ, Billing Status = Nothing to Bill | `6b1fa9917550ca82e614b9e7` |
| *Purchase Order Lines: what is left to bill* — created, **no nodes yet, unpublished** | `6b1fa9ce7550ca82e614beee` (trigger add/update of Quantity, Received Qty, Billed Qty, Product, Display Type) |

**Proved:** Invoices append — 148 → 149 controls, the only new one is Purchase Orders `…2cba`, 0 changed, views
unchanged (before/after diff by id). Contacts/Payment Terms/Taxes: one-way relations added nothing (re-read).
**TEST data:** PO **P00001** `807ee541-cf8c-4f32-a2ba-de18a534ea61` (Vendor Reference "TEST Purchase 24 - order 1",
vendor Sinar Teknologi Distribusi Sdn Bhd `dc6ae480-a4b2-4ec6-80d5-a1fd07475579`, terms 30 Days) with line
`622edb1e-e1af-4b7b-a3c5-81f8115b9cf4` "TEST [MYA-MOUSE] myMouse" ×10 @290, tax 10% G
(`0df2c369-9187-4031-9926-d90b09b8be49`) → line Subtotal 2,900.00 · rate 10 · Total 3,190.00 · Tax 290.00; PO
Untaxed 2,900.00 · Taxes 290.00 · Total 3,190.00 (**roll-ups pass**). P00001's **Status and Billing Status are
empty** — created by API, defaults don't apply.

## Part B — what is left, in order

1. **Lines workflow nodes** (`6b1fa9ce7550ca82e614beee`): branch by kind (service: Display Type Product + Product
   Type Service `e13e412c-f190-4786-9905-1288ea9b4a5e` → To Bill = Quantity − Billed; goods: Display Type Product →
   Received − Billed; else 0) via compute (`nullZero`) + update; then get the line's order and call a shared
   sub-process **Purchase Orders: Billing Status (one order)**: not Purchase Order → Nothing to Bill; any product line
   with To Bill ≠ 0 → Waiting Bills; any bill → Fully Billed; else Nothing to Bill. **Roll-up node gotcha:**
   `method count` + `worksheetId` was refused ("config.target 必填"); `method filled` refused as an invalid enum.
   Try `get_multiple` + `rollup count` with `target`, or `sum`. Both failed batches created nothing.
2. **"An order made without the form gets what the form fills"**: worksheet_event add on Purchase Orders, filter
   Status empty → Status RFQ, Billing Status Nothing to Bill, Order Deadline now if empty. Fixes P00001's empty
   Status on its next touch — re-save it or set Status by API for the tests.
3. **Confirm Order / Cancel / Create Bill**: each button workflow writes Requested action ("Confirm Order" /
   "Cancel" / "Create Bill"); a worksheet_event workflow per action (update of Requested action, filtered on its
   value) does the work and clears it. Tests write Requested action by API (buttons cannot be run through the MCP).
   - Confirm: any product line without a product → notice with Odoo's message; else Status = Purchase Order,
     Confirmation Date = now, then Billing Status sub-process.
   - Cancel: any bill of the order Posted → notice with Odoo's message; else Cancelled + Nothing to Bill.
   - Create Bill: model on *Invoice one order* `6aed2d6aba9d708102891429` and *Create Invoice: one order line*
     `6ab2d7f5789584ded345986f`. Bill fields: Type Vendor Bill `85e5899a-cc81-4f02-a4d1-a77fbd62ce55`, Customer /
     Vendor `6aa920d74a73a3142152e689`, Payment Terms `6aab8b6b7d58b0f449311740`, Fiscal Position
     `6ac33ef35e337edf2bf1c283`, Incoterm `6ab29feae54d2a34faaa991a`, Source Document `6aa9f847e54d2a34fa4dfef7`
     = PO reference, Terms `6aa9f847e54d2a34fa4dfef2`, Status Draft `0979d4bb-c722-4fa4-9591-1bfb0fb04d05`, Number
     "Draft", Accounting Date `6aa9f847e54d2a34fa4dfef0` = now, Tax mode `6aa9f847e54d2a34fa4dfef1` Tax Excluded
     `a28c4e64-a9eb-403c-b8e8-1b9d9d7e0d19`, Auto-post `…fef8` No `d4ba563c-b2e7-48b3-a6bb-017da4bea19a`, Payment
     Status `6ab357f3bd43f55762240c93` Not Paid `3d0c6b1e-5a52-4f0e-9c1a-8f1f6a0e2b41`, Journal `…517c` = first
     active Purchase journal (Type `6aa8f6c81204328eb1af1678` = Purchase `3649719d-d164-49bc-ac0e-026a83917942`,
     Active `6aa8f6c81204328eb1af167b`, sort Sequence `6aa9dabcbd43f55762c6f430`), Purchase Orders `…2cba` = PO.
     Lines (Invoice Lines `6aaa2b50e54d2a34fa4e0221`): Invoice `6aaa2baae43d174ab3749dea`, Display Type
     `6aaa2b81e54d2a34fa4e022c` (Product `7f1d6a5c-3c4e-4b8a-9d21-6b0f2a5e7c31`, Section
     `2a90c7e4-1f63-4de5-8a07-4c3b91d0e6f2`, Subsection `b4e3f0a1-59d8-42c6-9f15-7e2d8c4a3b60`, Note
     `d8c25b37-6e14-4a09-bf83-1d59e7c204af`), Product `…022d`, Label `6aaa2b50e54d2a34fa4e0222`, Quantity
     `…022f` = To Bill, Unit `…0230`, Unit Price `…0232`, Discount `…0233`, Taxes `6aad1419bd43f55762c758ab`,
     Sequence `…022b`; then Billed Qty += To Bill on the PO line. Watch Invoice Lines' own *fill the account of a
     new line* (it may overwrite Taxes with the product's) and the roll-ups: bill total must equal the PO total.
4. Views: *Requests for Quotation* (Status RFQ / RFQ Sent / To Approve) and *Purchase Orders* (Purchase Order,
   Cancelled? — check Odoo's action domain), table columns as Odoo's list.
5. Tests on TEST records (P00001 + a second TEST order with a service line), pass/fail per test.
6. Inventory receipt: read Transfer / Stock Moves / Operation Types structure; build only if append-only fits,
   otherwise write down exactly what is needed.
7. Docs in one pass (24-purchase.md shaped like 16-orders.md; LIVE-STATE "Purchase in detail"; REVIEWING row 24 +
   Part A; DECISIONS; CLAUDE.md index), commit, push both branches, CLOSE-OUT-2026-12.md.

**Decisions taken so far (go into DECISIONS.md):** one-way relations to master data (no reverse controls on
Contacts, Payment Terms, Fiscal Positions, Incoterms, Variants, Units, Taxes); Order Lines is a two-way relation
shown as an inline table, not a 子表 (the MCP cannot do the subtable handshake; the unlinked subtable is hidden as
ZZ obsolete, not deleted); buttons with logic write *Requested action* so every path can be tested through the API;
billing follows Odoo's default control policy by Product Type (goods on received, services on ordered); Billed Qty is
stored and written by Create Bill (a cancelled bill does not lower it — divergence); the bill-line → PO-line link
(Odoo `purchase_line_id`) is not built, to keep appends on existing worksheets to one.

**For the owner (CLOSE-OUT "Decisions for me" additions):** interaction rules (lines read-only on a confirmed order,
Received/Billed columns only on a purchase order) need the browser; `nullzero "1"` on the three line formulas and
Taxes needs the browser; Tax rate roll-up filter "Percentage only" needs the browser; the four accounting roles sit
at HAP's default on Purchase (own/add/delete/export) like the 56 worksheets above; placement of Invoices' Purchase
Orders control and of the Purchase section.
