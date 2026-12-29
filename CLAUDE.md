# CLAUDE.md

This is an Odoo 19.0 fork. **Everything Claude works on lives in `nocoly/`** — building the Nocoly HAP app
**ERP Master** as a replica of Odoo. (The owner renamed the app **"CRM odoo"** on 23 Sep 2026 and later
**"EMS"** — seen 14 Dec 2026. `hap.APP_NAMES` accepts only the first two, so **every build script refuses the app
today**; widen it only after re-reading what a script will save. "ERP Master" below means that app.)

**The app is much bigger than this directory's notes.** On 14 Dec 2026 it held 91 worksheets and 418 workflows —
Inventory, Point of Sale, MyInvois, accounting reports — mostly built in the browser by other administrators after
Sep 2026; by 15 Dec, after Purchase, CRM and Phases 5–6 were built through the API, 111 worksheets and 490 workflows; after Phase 7 (HR), 144 and 535; after its close-out, 535 workflows (recounted live after the obsolete workflows were deleted on the owner's word) and five HR roles with no members. After Phase 8 (Finance: Expenses, Bank Statements, Bank Reconciliation), 148 worksheets and 562 workflows (recounted live 15 Dec, 14:58); on 18 Dec, after other administrators' Inventory barcode work, 146 and 585; after the workflow clean-up that evening (`nocoly/WORKFLOW-CLEANUP-2026-12.md`: 8 unused workflows deleted, then 20 more on the owner's decision; 11 wait for the owner), 146 and 560 (all published); at 21:51, after more of other administrators' Inventory and Purchase work, 149 and 577; on 21 Dec (round 2, 18:47), 149 and 599, and **32 roles** — 13 module roles added (`nocoly/worksheets/40-module-roles.md`); at 22:58, after round 2's valuation and six features and Teh Li Wei's label printing, **155 and 631**; on 23 Dec, 20:24, after two days of the App Owner's building, **205 and 1,163** (1,104 on), 565 business rules; at 22:23 that evening 1,211 workflows (1,149 on), at 22:56 207 worksheets and 601 business rules (581 on); on 24 Dec, 05:46, 1,250 workflows (1,188 on) and 647 business rules (625 on); at 15:00, 209 worksheets, 1,276 workflows (1,202 on) and 721 business rules (699 on); on 26 Dec, 01:50, 210 worksheets, 1,343 workflows (1,293 on) and 791 business rules (768 on); on 29 Dec, 14:30, 217 worksheets, 26 custom pages and 1,468 workflows (1,436 on). Read **`nocoly/LIVE-STATE.md`** for what exists before trusting a hand-off or a build script. Nothing here asks you to change Odoo itself; `addons/` is read as the
reference for Odoo's own behaviour.

**The reference tenant casimir.odoo.com is gone** — its trial expired on 22 Sep 2026 and it answers only with a
"database blocked" page. Odoo's facts now come from `nocoly/reference/odoo-19.4/` (extracted from it while it
lived) and from the 19.0 source under `addons/`, which is behind the saas~19.4 tenant in places. Say which one a
fact came from. Never click Subscribe.

This file exists so an agent does not have to read 400 KB of reference material to start. Read the sections
below, then read **only** the specific functions the index points at.

## Never

- **Never write to the Sales app `3e596740-d096-42cd-b948-0b62a0220927`.** It is a separate brownfield app — and it has
  been deleted: on 14 Dec 2026 Nocoly answered "Application deleted". The rule stays in case it is ever restored.
  Reading it to identify a control is fine; writing to it is not.
- **Never run `nocoly/build/products.py layout`.** Its places and permissions predate another administrator's
  hand changes and running it reverts them. `products.py perms` is the narrow step that is safe.
- **Never delete without the owner's approval.** A mistake is disabled, or renamed `ZZ obsolete – `, and
  reported.
- **Never make an unpinned full control save.** See *Saving controls* below.
- **Never claim UI verification you did not do.** Implementation agents have no browser.

## Always

- Run build scripts with the CLI's own interpreter: `~/.hap-venv/bin/python nocoly/build/<script>.py <step>`.
  Never plain `python`. `hap` lives at `~/.hap-venv/bin/hap`.
- **Every step reads live state first and is safe to re-run.** Re-running must save nothing.
- **Read back every write** and `sys.exit` loudly if it did not store. Several HAP writes return success and
  store nothing, or store a malformed value.
- `hap.backup(...)` anything you replace. Backups go to `nocoly/build/backups/` and are not committed.
- Record every id in `nocoly/build/ids.json`. Keys are namespaced `"<Worksheet>: <name>"`. Never rename one.
- Aliases are **Odoo field names**; control names are Odoo's English labels.
- **Descriptions are for the app's users, not for us** (owner's rule, 22 Sep 2026). A control's or button's
  `desc`/`hint` says only what it does, in plain words. No Odoo, no field or model names, no divergences, no
  build notes. Divergences and reasoning go in `nocoly/worksheets/NN-name.md` and `nocoly/DECISIONS.md`.
- Test records are named `TEST …`.
- **Everything you make goes on GitHub in the same piece of work** (Travis, 25 Dec 2026): the source of plug-ins and own screens
  (`nocoly/deck/`, `nocoly/screens/get.py`), pages, scripts, documents. This repository is public: keys, share links, copies of the
  app's data and people's private data stay out; say so and give them to the user another way.
- **Branch names are proper: who, what, date** (Travis, 26 Dec 2026), for example `travis/ems-end-to-end-test-2026-12-26`. A cloud session starts
  on a made-up name (two words and a code): push under a proper name before the first pull request. Renaming the branch of an open pull
  request closes that pull request, and cloud sessions cannot use GitHub's rename call.
- **After every test read the workflows' run history** (*failed* and *stopped*), not only the records on screen: a failed run
  shows nothing in the app. Delete test data in bulk with `--no-trigger-workflow`.

## Saving controls

The one thing that breaks this app. `SaveWorksheetControls` replaces the **whole** control set, and the owner
hand-edits these worksheets in the browser while builds run — three times in one day.

- To **add** controls: `C.append_controls` — the server mints real ids and nothing else is re-sent. Never
  `C.add_fields` for this; its unpinned full re-save is the clobber risk.
- To **change** an attribute: read with `C.controls_with_version`, change only what you own, save with
  `C.save_controls(ws, ctrls, version=version)`, then prove by signature diff that only the intended controls
  moved. **The pattern is `nocoly/build/products.py:297` `step_perms`** — copy it.
- `add-fields` parks a new control at **row 9999**; only a full save places one, so **placement is the
  owner's**. Record the intent in a `*_PLACE` constant and say so in the report.

## The index — read these, not whole files

| Need | Where |
|---|---|
| **What exists in the app** — worksheets, records, workflows, roles, pages | `nocoly/LIVE-STATE.md` (14 Dec 2026) |
| **Moving the app, or a part of it, to a customer (checklist for all modules, 27 Dec 2026)**: the *Workflow Owner* and *Notify Others* of every workflow, other places that name one of us, keys, own screens with fixed ids. **If you build something that has to be set again at a customer, add it there** | `nocoly/TRANSFER-TO-CUSTOMER.md` · `nocoly/build/workflow_owners.py` (`count` · `check`, only reads) |
| **Inventory against Odoo 19, item by item (28 Dec 2026)**: 1,701 menus, settings, screens, buttons, filters, fields, prints, refusals and automatic actions, the paid parts too; for each one same, different, missing or in another module, its place in Odoo's source and in EMS, the test that shows it, what to do and in which part; what a new company sets up and what is still fixed; where a record is found by its name. **When you repair one, change its line in `source/items.jsonl` and run `source/build.py`; never edit the pages** | `nocoly/inventory-vs-odoo19/README.md` · `missing-and-different.md` · `other-modules.md` · `new-company.md` · `found-by-name.md` beside it |
| **Orders, field by field and workflow by workflow** | `nocoly/LIVE-STATE.md` › *Orders in detail* |
| **Invoices, field by field and workflow by workflow** | `nocoly/LIVE-STATE.md` › *Invoices in detail* |
| **Purchase — requirements, every id, the tests** | `nocoly/worksheets/24-purchase.md`; summary in `LIVE-STATE.md` › *Purchase in detail* |
| **CRM — requirements, every id, the tests** | `nocoly/worksheets/25-crm.md`; summary in `LIVE-STATE.md` › *CRM in detail* |
| **Phases 5–6 — Analytic Accounting, Manufacturing, Repair, Maintenance, Project, Timesheet: requirements, every id, the tests** | `nocoly/worksheets/26-analytic.md` … `31-timesheet.md`; summaries in `LIVE-STATE.md` › *<Module> in detail* |
| **Phase 7 — Employees, Time Off, Recruitment, Fleet, HR bridges: requirements, every id, the tests** | `nocoly/worksheets/32-employees.md` … `36-hr-bridges.md`; summaries in `LIVE-STATE.md` › *<Module> in detail*; what waits for the owner: `nocoly/CLOSE-OUT-PHASE-7-2026-12.md` |
| **Phase 8 — Expenses, Bank Statements, Bank Reconciliation: requirements, every id, the tests** | `nocoly/worksheets/37-expenses.md` · `38-bank-statements.md` · `39-bank-reconciliation.md`; summaries in `LIVE-STATE.md` › *<Module> in detail*; what waits for the owner: `nocoly/CLOSE-OUT-PHASE-8-2026-12.md` |
| **Matching through Invoicing without editing it** — *Match a document* called from a sub-process step; a relation read as text stops a code step; a search cannot read a lookup; *relation is empty* is condition 32; MyInvois sends on posted customer documents, so test with vendor bills | `39-bank-reconciliation.md` › §0, §7 · `37-expenses.md` › §7 (whose writes start other workflows) |
| **Dates in workflows** — any Date-field condition stops the run (`NumberFormatException`) and a Date reaches a code step empty: compare **day numbers** from `dateDiff` steps (they count both ends); a query's `{and:[a,{or:[b,c]}]}` is stored as `(a) or (b and c)`; MCP button OR-conditions are stored as AND | `32-employees.md` › §7 · `33-time-off.md` › §7 |
| **Using Inventory's own workflows without editing them** — a sub-process step that calls an existing workflow; a guard branch before steps that must not run; button conditions and visibility the MCP saves wrong; a trigger's *or* saved as *and* | `27-manufacturing.md` › *Found while building* · `28-repair.md` › *Found while building* · `31-timesheet.md` › *Found while building*; helper scripts are not committed, the commands are in those sections |
| **Building through the Nocoly MCP (no hap CLI)** — node placement, sub-processes, what it cannot do | `24-purchase.md` › *Found while building*; a relation set to the trigger record, `record run-action`, a workflow step fixed in place: `25-crm.md` §7 |
| **Phase 1 close-out** — 15's defects, Payment Terms' rules, TEST records, the four roles, re-read 14 Dec 2026 | `LIVE-STATE.md` › *Phase 1 re-checked live*; `REVIEWING.md` › *Phase 1 close-out* |
| **The 19–21 Dec whole-app browser test run** — what it fixed (F02–F11; P4-1, P4-4; Phase 8: the findings once left for the owners — POS sessions and till cards, cancelled bills, imports, Amount Due on entries, stock references, invoice line removal, duplicate stock lines, replenishment of a location with shelves, a reordering rule with no route or vendor, a posted POS order's customer, a hand-typed purchase line's empty receipt and a shelf rule's purchase received off the shelf (F03-3c, F03-3d)), how the items once still open were closed (F03-3's rule on a parent location fixed — shelf and bay replenishment; P4-3's **Average Cost (AVCO)** built and tested, FIFO and Perpetual not built; F07-1 kept; F16's Lead Rotting Alert passed 22 Dec, p115), how every one of the failed steps was resolved (each remarked in the artifact's *Failed steps* tab, from `resolutions.json`), the POS consolidated and self-billed e-invoices, opening balance and stock closing tested, the set-up it made, Phases 4–6 (every worksheet, the 19 roles, the schedules), the TEST QA records, the mistakes it undid | `nocoly/TEST-RUN-2026-12.md`; the step-by-step log is the *EMS test plan* artifact (`nocoly/artifacts/ems-test-plan/log.json`) |
| **Roles for Purchase, Manufacturing, Maintenance, Project, Timesheets, Expenses; the accounting, inventory and employee roles extended** — every cell from Odoo's `ir.model.access.csv`, view restrictions for record rules, the user a member of all 20 | `nocoly/worksheets/40-module-roles.md`; builder `nocoly/build/roles_modules.py` (`plan` · `create` · `extend` · `members` · `check`); re-run `plan` after adding a worksheet |
| **Role permissions of the whole app (25 Dec)**: every worksheet by every role, the new role CEO, what was tightened and opened and why, every setting before and after | `nocoly/worksheets/44-role-plan.md` · `nocoly/build/roles-2026-12-25.json`; as a page, in Chinese: `nocoly/artifacts/ems-role-plan/index.html` |
| **Custom buttons (rule of 25–26 Dec 2026)**: six colours with one meaning each, one icon for the same thing, the order and the menus on the record page and above ticked rows, who may press what; the tool that checks and sets them. **After making a button or a view run `check`; before deleting a button run `callers`** (HAP deletes its workflow with it) | `nocoly/worksheets/45-buttons.md` · `nocoly/build/buttons.py` (`check` · `look` · `order` · `roles` · `callers`); page: `nocoly/artifacts/ems-buttons/index.html` |
| **Dates (rule of 25 Dec 2026)**: every date is shown as DD/MM/YYYY, every date with a time as DD/MM/YYYY hh:mm:ss AM/PM, in English; how a workflow reads such a field; the script that checks all fields and charts and puts new ones right | `nocoly/DATE-FORMATS-2026-12.md` · `nocoly/build/date_formats.py` (`check` · `fields` · `charts`) · `nocoly/BUILDING.md` › *Dates* |
| **Operation Deck**: the sixteen Odoo-like pages (one per module, Point of Sale included) — source, how to change, check and show a version, how to go back | `nocoly/deck/README.md` · `nocoly/deck/ENGINE.md` |
| **The code of the own screens** (till, sales reports, scan screen, product availability, ZPL files: custom fields with code), as copies of what is live, and the script that makes them again | `nocoly/screens/README.md` · `nocoly/screens/get.py` |
| **How the work of 24–25 Dec was done** — every script and note, as run (tests, repairs, roles, dates, pages). To look something up, not to run again: many change the live app | `nocoly/work-2026-12/README.md` |
| **The settings as they were before each change of 25 Dec** (workflows, fields, rules, views, charts, roles), to take one thing back | branch `ems-settings-backup-2026-12-25`: `README.md`, `INDEX.tsv` |
| **Round 2 (21 Dec): unused workflows deleted, roles, the design choices, FIFO, Perpetual, F07-1, six features** | `nocoly/TEST-RUN-2026-12.md` › *Round 2* |
| **FIFO and Perpetual (at invoicing) valuation** — every id, how P2/P3 book, the fixes, F23–F24 | `nocoly/worksheets/41-fifo-perpetual.md` |
| **Kits, repair Remove/Recycle, recurring maintenance, project stages and milestones, work orders and backorders, analytic distribution on invoice lines** — every id, the differences from Odoo, F27–F32 | `nocoly/worksheets/42-round2-features.md` |
| **The Simplified Chinese language pack (zh_hans)** — how HAP stores a pack (item types, keys, `EditAppLang`), the terms decided and the per-item overrides, how to preview it without changing anyone's language, how to add new texts | `nocoly/worksheets/43-language-pack.md`; builder `nocoly/build/applang.py` (`export` · `merge` · `lint` · `plan` · `write` · `check`); dictionary `nocoly/build/applang_zh_hans.json` |
| **Why workflows failed after the test run (22–23 Dec)** — cause and fix of each of 127 workflows, 33 more faults found by reading and checking, what the test run missed; Travis's ten workflows changed and tested on 23 Dec | `nocoly/WORKFLOW-ERRORS-2026-12.md`; in Chinese, with filters: the *EMS 错误与业务规则* artifact (`nocoly/artifacts/ems-errors-rules/`) |
| **Business rules that prevent errors** — 69 proposed 23 Dec, 67 live and 2 not needed on 24 Dec, 05:43; 59 built on the user's word and tested in the browser (*The eleven*, *The forty-eight*: ids, tests, how to undo): condition, message, Odoo source. **Delete is off on 122 worksheets and batch edit on 41** (since the scan's settings, below): clean up with hap-cli, the MCP or the *Data Management* view | `nocoly/BUSINESS-RULES.md` |
| **Point of Sale: Travis's work files** — plans, user guides, the till's script, the source of the *Point of Sale* view plug-in (Sep–Nov 2026; the live app wins where they differ) | `nocoly/pos/README.md` |
| **The user-flow test of 24–25 Dec: 191 jobs in 11 modules done in the browser, 128 bugs and 110 missing features, all repaired or built by the night of 26 Dec** — the list with the state of every repair, whose part each is, the records to leave alone (the user's word of 25 Dec: repair all bugs, then build all missing features, whoever's part it is) | `nocoly/USER-FLOW-TEST-2026-12.md`; every step, how to see each fault again and its cause with ids: `nocoly/artifacts/ems-user-flow-test/` (`index.html` opens from disk, in Chinese; `data.json`) |
| **The test of 26–28 December, from start to end, with repeat rounds** — flows, scripts, every step, verdicts, how to go on (`RUNLOG.md` first); the owner's requests of that run and their state | `nocoly/work-2026-12/e2e-26-dec/` · `nocoly/REQUESTS-2026-12-26.md` · page: `nocoly/artifacts/ems-e2e-test/index.html` |
| **The look of all e-mails (26 Dec 2026)**: one design for the 18 e-mail steps, the wording rules, how to change it everywhere, how to go back | `nocoly/work-2026-12/e2e-26-dec/mail/README.md` · `mail/design.js` |
| **The look of all PDF print templates (26 Dec 2026)**: one generator, the style rules, the original files; a template keeps its id and exactly its fields (`marks.py`) | `nocoly/work-2026-12/e2e-26-dec/print/STYLE.md` · `print/build.py` · `print/old/` |
| **The scan of 24 Dec and the 79 settings that came of it, all live since that afternoon** — 643 checks of Odoo 19.0 against the live app; each setting with the browser test of both sides, the 18 workflows (Casimir's, Teh Li Wei's, Travis's) that got a check, what differs from the proposal, what went wrong and how to undo. **System tables are read-only, lines are added on their own document only, Taxes, States and Payment Methods have a unique index** (deleted records count too). The colleagues build at the same time: before publishing one of those workflows see that the check is still in it | `nocoly/BUSINESS-RULES.md` › *The scan of 24 December*; settings with field ids: `nocoly/build/rules-scan-2026-12-24.json`; in Chinese, with filters: the *EMS 错误与业务规则* artifact |
| **What a rule, a required field, a lock or a feature switch really stops (and what goes round all of them); when HAP drops a run; empty search values; how to change a published workflow safely; why a notice crashes a run; clean-up without starting workflows** | `nocoly/BUILDING.md` › *Read 22–23 Dec 2026* |
| **Before you add a total (roll-up): how one can make HAP leave out lines of the same change** (a lot on two shelves, 26 Dec), the order in which new helpers are filled, two-way links to old relations, what *Identify duplicates* sees; the scripts that compare every total of the app with its records | `nocoly/BUILDING.md` › *Found in the night of 25 December 2026* · `nocoly/work-2026-12/dates/all_totals.py`, `balances.py` |
| **Unique indexes, «this record is saved» in a rule, computed fields in workflow conditions (a wrong type id is never true and nothing says so), «or» in a search, helper fields on old records** | `nocoly/BUILDING.md` › *Tried 24 Dec 2026, afternoon* |
| **Round 2 gotchas** — *Confirm one document* starts only the workflows on its trigger list; the MCP's batch branch fault again; the MCP cannot use a published workflow as a sub-process (add it with hap-cli); never `node add --place withdraw` (it cut the steps below off; `workflow rollback` without a version discards a draft) | `nocoly/TEST-RUN-2026-12.md` › *Round 2* › *Found while building round 2* |
| **What is waiting for the owner** | `nocoly/CLOSE-OUT-2026-12.md` (Phase 1, Purchase) · `nocoly/CLOSE-OUT-CRM-2026-12.md` (CRM) · `nocoly/CLOSE-OUT-PHASES-5-6-2026-12.md` (Phases 5–6) · `nocoly/CLOSE-OUT-PHASE-7-2026-12.md` (Phase 7) · `nocoly/CLOSE-OUT-PHASE-8-2026-12.md` (Phase 8) · `nocoly/WORKFLOW-CLEANUP-2026-12.md` (11 workflows that look unused; the 28 deleted on 18 Dec and their backups) |
| Helpers: `control` `save_controls` `controls_with_version` `add_fields` `append_controls` | `nocoly/build/common.py:85-205` |
| Rules: `cond` `any_of` `item` `upsert_rules` | `common.py:233-275` |
| Views: `sort_spec` `switch_filter` `upsert_views` `view_info` | `common.py:275-360` |
| Buttons: `publish` `button_workflow` `upsert_buttons` `structure` | `common.py:371-425` |
| Records: `records` `row_id` | `common.py:425-450` |
| **Status buttons, the reference build** | `nocoly/build/invoices.py:728-765` (`status_when`, `step_buttons`) |
| **Workflow internals**: `branch_paths` `save_path` `nodes_by_name` `save_search` `patch` `set_fields` | `invoices.py:906-1077` |
| **A multi-node workflow with branches and formulas** | `invoices.py:959` `step_numbering` |
| **A rollup workflow over a subtable** | `nocoly/build/invlines.py:715` `rollup_nodes`, `:849` `step_rollup` |
| **Mounting a subtable; computed controls** | `invlines.py:432` `step_mount`, `:525` `step_computed` |
| **Seeding records from the tenant** | `invlines.py:1089` `step_seed` |
| Narrow version-pinned control save | `nocoly/build/products.py:297` `step_perms` |
| Platform gotchas, one section per topic | `nocoly/BUILDING.md` — 1083 lines, read the section not the file |
| Why a decision was taken | `nocoly/DECISIONS.md` |
| Per-worksheet requirements and test results | `nocoly/worksheets/NN-name.md` |
| Odoo model extracts from the tenant | `nocoly/reference/odoo-19.4/<model>.md` |

## Control types (HAP)

`2` text · `6` number · `8` currency · `11` dropdown · `14` attachment · `15` date · `16` date-time ·
`22` divider · `26` member · `29` relation · `30` lookup · `31` formula · `33` auto-number · `34` subtable ·
`36` checkbox · `37` rollup · `41` rich text · `42` signature · `49` search button · `52` section.
Full map: `hap_cli/core/worksheet.py` `_TYPES`.

**`fieldPermission` is three inverted flags** — hidden / read-only / hidden-on-create, where `0` turns the
restriction **on**. `111` unrestricted · `101` read-only · `011` hidden · `100` read-only and off the create
form. A hidden field is never a column; hidden-on-create is not the same thing.

**An API write works whatever the permission** — `011` hidden and `100` read-only both store through
`record update`, and a workflow update node writes them too. Permission governs the *form*, not the API. **Since hap-cli 0.9 (23 Sep 2026) that needs `--ignore-rules`**: without it `record create/update` checks the form's read-only and required fields and business rules and refuses. `nocoly/build/hap.py run()` adds it to every record write; a raw `hap worksheet record update` you type yourself must pass it.

**But no single read path is complete, and they differ.** Measured on Orders, 21 Sep 2026:

| Control | Permission | `record get` | `common.records` listing |
|---|---|---|---|
| Prepayment Percentage | `011` hidden | `100.00` | **empty** |
| Invoicing Closed | `100` read-only | **None** | `1` |
| Signed By | `100` read-only | **None** | the value |
| Status | `100` read-only | the value | the value |

Status is `100` and both paths return it, so this is not permission alone — the three that vanish were added
to the worksheet **after** those records existed. **Never conclude a field is empty from one read.** Cross-check
with the other path before reporting a gap; this has produced two wrong conclusions and one wrong entry in
these notes.

## Computation

- A **function default** (`advancedSetting.defaulttype "1"` + `defaultfunc`) is evaluated **client-side, in
  the form only**. A seeded or API-written record stores it **empty**. Anything not typed by a person must be
  a **Formula (type 31)**.
- A control that reads a **rollup** must likewise be a Formula — a roll-up is computed server-side and has no
  value while the form is open.
- A rollup needs `dataSource='$<relation control id>$'` and `sourceControlId='<child control id>'`;
  `enumDefault` 5 = sum, 6 = count. Its own `advancedSetting.filters` writes a single select's "is" as
  `filterType` **51**, where a business rule writes **2**.

## Rules and filters

`SHOW HIDE READONLY REQUIRE ERROR = 1 2 4 5 6` (rule item types) · `CONTAINS EQ NE EMPTY NOT_EMPTY = 1 2 6 7 8`
(filter operators) · `INTERACTION VALIDATION = 0 1`. A rule applies its action while its condition holds and,
for show and hide only, **the opposite when it fails** (read-only, editable and required just stop) — so write `<action> · equals`, never `<opposite> · not equals`.
`controlIds: []` is normal app-wide; targets live in `ruleItems[].controls`. A filter entry with an empty
`controlId` is a **group wrapper** whose real condition sits in `groupFilters`.

## Reading records

Neither path is complete — see the table above. `common.records` drops hidden fields; `record get` dropped
controls added after the record existed. **Read both before concluding a field is empty.**

**A listing without a view loses records** (found 23 Dec 2026). `GetFilterRows` with no `viewId` applies one of the
worksheet's views, so 43 of 198 worksheets came back short: Leads 0 of 27, Tasks 0 of 39, Invoices 81 of 294. Count with
`common.all_rows` (it passes the worksheet's own id as `viewId`, which means all records), never with `common.records`,
`hap worksheet record list`, the MCP's `get_record_list` or a pivot on a view (the pivot applies that view's filter). The old "Leads cannot be listed" was this;
no ticket is needed. **A listing can also misread a checkbox** — Mediums' Active reads 0 there and
1 through `record get`, a filter and the record log (25 §8.2).

**Re-saving a custom button whole is not round-trip safe**: send a relation condition's values as record ids and
`addRelationControl` back as `addRelationControlId`, or the save empties them; compare every key after (25 §8.2).

## Working with the owner

They build in the browser at the same time, so **app state moves under you**. Read it; do not trust a brief's
control count. Report what you found instead of adjusting to it silently.

## Working beside other builders (draft, 24 Nov 2026)

Several people and AI sessions now build EMS at once. Start with `nocoly/NEXT-STEPS.md`; build by
`nocoly/BUILD-RULES.md`. Where `nocoly/reference/odoo-19.4/` and the 19.0 source do not answer, `nocoly/REFERENCES.md`
names a local Odoo 20 and an online instance. Until the owner settles `nocoly/PARALLEL-BUILD.md`:

- **Write only to your own module** (`nocoly/MODULES.md`); anything else is read-only. Ask its owner instead.
- **Claim before the first write** in `nocoly/CLAIMS.md`: the worksheets you change, the ones joined to them, and the
  workflows that write to them. One writer per cluster. **Requests to your module** stand in the same file: read them first.
- **Re-read before every change**: the app moves under you.
- **Name workflows `<Module> - <what>`**; never reuse a name within a module.
- **Silent traps found since 0.8.31** (`nocoly/TRAPS-HAP-CLI-0.9.md`): OR filters in a get-single-record step are
  ignored when written in the old slot (P41); "equals" on a multi-record relation compares the whole set; do not
  save V3-made roles in the role editor (P43).
