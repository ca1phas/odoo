# Close-out — Phases 5–6: Manufacturing, Repair, Maintenance, Project, Timesheet (+ Analytic Accounting) — 15 Dec 2026

Built in EMS `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9` (org Nocoly) on the owner's brief of 14 Dec 2026, through the Nocoly MCP
and hap-cli 0.9.24, between 23:15 on 14 Dec and 00:57 on 15 Dec 2026 app time (UTC+8). Everything was tested through the API on TEST
records; **nothing was seen in a browser**. Odoo's facts come from the 19.0 source under `addons/` (`reference/odoo-19.4/`
holds no extract for these apps). Detail per module in `worksheets/26-…` to `31-…`; the app as it stands in `LIVE-STATE.md`.
*Phases 5–6* are the brief's and `plan/phases.json`'s numbers; the plan pages, renumbered on 14 Dec, show Manufacturing,
Repair and Maintenance in Phase 4 *Inventory & Manufacturing* and Project and Timesheet in Phase 6 *Services*. The three
pages were republished with this status on 15 Dec 2026 at about 01:02 app time.

## Done

| Module | Section | What was built | Tests | Hand-off |
|---|---|---|---|---|
| **Analytic Accounting** (bundle, owner: "build Analytic Accounting now, for Phase 6") | Analytic Accounting `6b20092baf1ecb19308246c9` | Analytic Accounts `6b200945a62994a5e39a40f3` (Plan, Debit / Credit / Balance), Analytic Lines `6b20095c6833155b66a63998`; 2 workflows, 3 views | 8, all pass | `worksheets/26-analytic.md` |
| **Manufacturing** | Manufacturing `6b200b58c315743199b3efce` | Manufacturing Orders `6b200bba6833155b66a63a2e` (Confirm · Check availability · Produce All · Cancel; a rule fixing a confirmed order), Bills of Materials `6b200b77050e3b2a11d0d347` + BoM Lines `6b200b8a6833155b66a63a1a`, Operations `6b200b816833155b66a63a10`, Work Centers `6b200b62050e3b2a11d0d33c`; 12 workflows (4 behind the buttons, 1 a sub-process). Components and the finished product move through **two Inventory transfers per order**, reserved and posted by Inventory's own workflows, called as sub-processes (none changed). **Stock Moves gained two controls** (proved id by id) | 19: 15 pass, 4 failed and fixed | `worksheets/27-manufacturing.md` |
| **Repair** | Repair `6b2017357d1d8660ac2b871b` | Repair Orders `6b20174da62994a5e39a4485` (Confirm Repair · Start Repair · End Repair · Cancel Repair · Set to Draft), Repair Parts `6b201759050e3b2a11d0d64e`, Repair Tags `6b20173a050e3b2a11d0d643`; 13 workflows (5 behind the buttons, 1 a sub-process); Add parts through one Inventory transfer per order. No existing worksheet changed | 12, all pass | `worksheets/28-repair.md` |
| **Maintenance** | Maintenance `6b201b3e7d1d8660ac2b8895` | Maintenance Requests `6b201b646833155b66a63e15` (board by Stage), Equipment `6b201b567b41a95eb722c1dc`, Equipment Categories `6b201b457b41a95eb722c1d2`, Maintenance Teams `6b201b41050e3b2a11d0d681`; 2 workflows | 10, all pass | `worksheets/29-maintenance.md` |
| **Project** | Project `6b201c8f1d1b1d1d415e34a9` | Projects `6b201ca6a62994a5e39a4650` (its own analytic account), Tasks `6b201cbb7b41a95eb722c2a8` (board by Stage), Task Stages `6b201caee65be97d2483891a`, Project Tags `6b201c947b41a95eb722c287`; 2 workflows | 8, all pass | `worksheets/30-project.md` |
| **Timesheet** | (on Analytic Lines) | Task, Project, Employee (a member) on Analytic Lines; Timesheets, Allocated Time, Time Spent, Time Remaining on Tasks and Projects; 2 workflows (the first switched off and renamed *ZZ obsolete*) | 9: 7 pass, 2 failed and fixed | `worksheets/31-timesheet.md` |

**In all: 18 new worksheets in 5 new sections, 33 workflows (32 published, 1 switched off), 66 tests — 60 passed first
time, 6 failed and were fixed and then passed, none left failing.** Existing worksheets changed: **Stock Moves only**
(two appended relations). Inventory's workflows (Teh Li Wei's) were called, never edited. No role, no role member and
no record outside TEST was touched; nothing was deleted. TEST stock was posted: 10 legs and 3 seats received, used and
made through TEST transfers; no journal item was booked (Journal Items still 192).

## Decisions for me

1. **Roles for the six modules.** No role was changed (not approved): every new worksheet has whatever HAP gives a new
   worksheet in each of the 14 roles — check it before anyone outside the admins uses these sections. Options: (a) four roles as Odoo's apps — *Manufacturing
   User*, *Maintenance Technician*, *Project User*, and timesheets for all users; (b) extend *Inventory User* to
   Manufacturing and Repair; (c) leave it until the apps are in use. **Recommend (a) for Manufacturing / Repair /
   Maintenance / Project, with Timesheets open to every user on their own lines, and Analytic Accounts read-only except
   for the accounting roles.** Who belongs in them is yours.
2. **A real Manufacturing and Repair operation type for Shah Alam.** Orders now need an operation type picked by hand; the
   tests used *TEST MRP 27 - Shah Alam: Manufacturing*. Options: (a) add *Manufacturing* and *Repair* to Operation Types'
   *Type of Operation* (a change to Teh Li Wei's control) and make *Shah Alam: Manufacturing* (WH/MO/) and *Shah Alam:
   Repairs* (WH/RO/), WH/Stock → WH/Stock; (b) make the two records as *Internal Transfer* kind without changing the
   control. **Recommend (b) now, (a) with Teh Li Wei.** Then a form default on the order's Operation Type.
3. **Done 21 Dec 2026 (round 2, on the user's word):** Analytic Accounting now follows Invoicing; Timesheets stay views of Analytic Lines. **Placement.** The five new sections sit at the foot of the menu; Stock Moves' two new controls at rows 10001–10002;
   every new worksheet's controls where the build put them. Options: leave; move Analytic Accounting next to the accounting worksheets;
   move Analytic Lines into a *Timesheets* section (it can sit in only one). **Recommend: Analytic Accounting next to
   the accounting worksheets (Odoo keeps it under Accounting › Configuration), Timesheets as views on Analytic Lines for now.**
4. **Done 21 Dec 2026 (round 2, on the user's word):** *Internal Maintenance* made; the stage dropdown and the analytic accounts as recommended. **Seeding Odoo's shipped records** — not approved this run: the analytic accounts *Time Off* and *Operating Costs*; the
   maintenance team *Internal Maintenance*; a stages worksheet with Odoo's four maintenance stages (today a dropdown).
   **Recommend: seed *Internal Maintenance*; keep the stage dropdown; skip the two analytic accounts until accounting uses
   analytic plans.**
5. **Browser checks** (none done): the order, repair, request, project and task forms and their tables; the four boards
   (By State, By Status, Maintenance Requests, Tasks) — can a card be dragged; the buttons and Manufacturing's Cancel
   confirmation; the notices in the Workflow inbox; entering time from a task (the defaults Task → Project → Analytic
   Account). Each hand-off lists its own.
6. **The switched-off workflow** *ZZ obsolete – Analytic Lines: a timesheet takes its task's project …*
   `6b201de4a7d279fdd1be7ac4`: delete it (recommended) or keep. **Deleted 15 Dec 2026** (owner: "delete the other ZZ obsolete items too").
7. **Not built now** — say which to build next: Manufacturing work orders and partial production (27 §5); Repair's
   Remove / Recycle moves and quotations (28 §4); maintenance recurrence (29 §4); project stages, milestones, sharing (30
   §4); timesheet cost once Employees exist (31 §3); analytic distribution on invoice and order lines (26 §5).
8. **Kit bills of materials.** *Kit* is offered as a BoM Type but has no effect (no sales or delivery explodes a kit).
   Options: hide the option; leave it with its note; build kit explosion with Sales and Inventory. **Recommend: leave it
   until a kit product is sold.**
9. **Deleting the TEST records** below, once the browser checks are done.

## TEST records to delete

**Kept (user, 21 Dec 2026: "测试数据 不需要删").** The test data stays in the app; nothing listed below is deleted, and the steps that delete it are not run.

Every record this run made, all named `TEST …` (or numbered by the app and made only by the tests). The transfers'
**move lines, stock rows and stock ledger rows** that Inventory's own workflows wrote for TEST transfers WH/IN/00392 and
WH/TESTMO/00389–00400 are not listed one by one; find them by those transfers. The TEST vendor *TEST Purchase vendor with
a fiscal position* `c8ab9ba0-1a66-4054-a39a-44706f87dacf` (Purchase's, reused here) is listed in `CLOSE-OUT-2026-12.md`.

| From | Worksheet | Record | Row id |
|---|---|---|---|
| 26 | Analytic Accounts | TEST Analytic 26 - account A | `c0c7179e-4a14-4cd2-bcda-e3d9426f2fcf` |
| 26 | Analytic Accounts | TEST Analytic 26 - account B (archived) | `4e60b7b5-09d2-42b7-93e1-ed7a8f78368e` |
| 26 | Analytic Lines | TEST Analytic 26 - cost | `9470e489-679e-4584-87eb-a962ca41df7b` |
| 26 | Analytic Lines | TEST Analytic 26 - revenue | `ab354c2d-f4a1-48df-9ec0-d69230c7acd1` |
| 26 | Analytic Lines | TEST Analytic 26 - no defaults | `79300fbe-d43a-4bb2-90e4-6edbc729d808` |
| 27 | Products | TEST MRP 27 - stool | `cce9498f-7202-456a-a80f-48e022cd2472` |
| 27 | Products | TEST MRP 27 - leg | `26ebcebf-5033-43ec-b474-e3c8b5af6471` |
| 27 | Products | TEST MRP 27 - seat | `8a06a080-b867-4159-8a38-b6332ae6da15` |
| 27 | Product Variants | TEST MRP 27 - stool | `bccd60ca-79fa-49b9-b694-a5c03054d07b` |
| 27 | Product Variants | TEST MRP 27 - leg | `a506bdda-eec5-4743-a639-1e3d8a30ac4a` |
| 27 | Product Variants | TEST MRP 27 - seat | `e9595f63-b75e-4138-9f67-004b27969405` |
| 27 | Operation Types | TEST MRP 27 - Shah Alam: Manufacturing | `ee9fca6f-da38-4787-b2f7-88e18d9274ca` |
| 27 | Work Centers | TEST MRP 27 - assembly bench | `b662763d-4f11-4b94-8eaf-335b7691c65b` |
| 27 | Bills of Materials | TEST-BOM-STOOL | `a24f6329-4171-42bd-a44c-9f3471f6ae17` |
| 27 | Operations | TEST MRP 27 - assemble the stool | `cbf71818-363c-4d7d-9530-c97d6ebeee24` |
| 27 | BoM Lines | TEST legs | `7811fbc1-b84f-493b-9cc5-3f094f804926` |
| 27 | BoM Lines | TEST seat | `647dfda7-5767-4692-a6c5-2102cb8d3a87` |
| 27 | BoM Lines | TEST seat (defaults test) | `3da0b9fd-4e77-4eac-96c5-a713bd11482b` |
| 27 | Manufacturing Orders | WH/MO/00001 | `4cce2147-0efe-4364-ac19-b2b439cb2e0d` |
| 27 | Manufacturing Orders | WH/MO/00002 | `dd751b83-3bfb-47f2-993a-1b88b43f4fdc` |
| 27 | Manufacturing Orders | WH/MO/00003 | `fddf5c7e-f17b-4f05-9d2b-18f01b8f490c` |
| 27 | Manufacturing Orders | WH/MO/00004 | `daa32712-ae49-415d-9124-2715db45d839` |
| 27 | Manufacturing Orders | WH/MO/00005 | `2462ad91-bde1-49ac-a929-2688e54a7c14` |
| 27 | Manufacturing Orders | WH/MO/00006 | `738ce31f-cf5f-439e-95d3-c321bf351601` |
| 27 | Purchase Orders | P00007 (TEST MRP 27 components) | `491f37db-9424-4595-9608-7a8a8792db78` |
| 27 | Stock Moves | TEST MRP 27 - debug move | `839993e4-ebaa-4c22-ae3b-acca6260c297` |
| 27 | Transfer | WH/TESTMO/00391 (WH/MO/00001) | `8e54c023-f64c-4daa-b021-b36f663338ac` |
| 27 | Transfer | WH/TESTMO/00390 (WH/MO/00001) | `0eff9890-a570-4be8-bc2e-2277ff921e1e` |
| 27 | Transfer | WH/TESTMO/00389 (WH/MO/00001) | `132cd336-a64d-4f53-a50f-d3ad936d86b4` |
| 27 | Stock Moves | WH/MO/00001 [TEST-MRP-SEAT] TEST MRP 27 - seat 2.0000 | `75a74fdf-b2e1-4128-9760-e54394c63399` |
| 27 | Stock Moves | WH/MO/00001 [TEST-MRP-LEG] TEST MRP 27 - leg 8.0000 | `04b07724-cd40-4fe3-bf02-d63875d7ea5d` |
| 27 | Stock Moves | WH/MO/00001 [TEST-MRP-STOOL] TEST MRP 27 - stool 2.0000 | `1d8f0c2d-6c84-47c7-b43e-381f9bfdaca3` |
| 27 | Transfer | WH/TESTMO/00394 (WH/MO/00002) | `9e7ae07d-1434-425d-a71e-0d6c94e200c8` |
| 27 | Transfer | WH/TESTMO/00393 (WH/MO/00002) | `2875e7d0-dc0f-455b-b468-1397784f635b` |
| 27 | Stock Moves | WH/MO/00002 [TEST-MRP-SEAT] TEST MRP 27 - seat 1.0000 | `bde85b69-486b-42f5-b4b2-ba7f4fd91c0c` |
| 27 | Stock Moves | WH/MO/00002 [TEST-MRP-LEG] TEST MRP 27 - leg 4.0000 | `7918b8e6-5429-412c-b2c7-222ad848e8dd` |
| 27 | Stock Moves | WH/MO/00002 [TEST-MRP-STOOL] TEST MRP 27 - stool 1.0000 | `e6624b46-736e-40dc-976a-5aa767565f07` |
| 27 | Transfer | WH/TESTMO/00395 (WH/MO/00003) | `5610d9c0-6c52-41d6-a43f-f92873e50d7d` |
| 27 | Transfer | WH/TESTMO/00396 (WH/MO/00003) | `d6f0a2dd-1ac7-43c8-8908-d25a4bf515ac` |
| 27 | Stock Moves | WH/MO/00003 [TEST-MRP-SEAT] TEST MRP 27 - seat 3.0000 | `ada98add-88de-4a09-8ee9-c6684845ad5b` |
| 27 | Stock Moves | WH/MO/00003 [TEST-MRP-LEG] TEST MRP 27 - leg 12.0000 | `0b0c6cf6-ba4c-4a26-94de-173348036832` |
| 27 | Transfer | WH/TESTMO/00397 (WH/MO/00004) | `604b361d-ca4b-4519-9ae3-5c7c653c37a0` |
| 27 | Stock Moves | WH/MO/00004 [TEST-MRP-SEAT] TEST MRP 27 - seat 3.0000 | `068b0ead-45cc-4584-aedd-0bbe1b234e61` |
| 27 | Transfer | WH/TESTMO/00398 (WH/MO/00006) | `fdf3b5b5-297d-4855-b809-1257a5679eb9` |
| 27 | Stock Moves | WH/MO/00006 [TEST-MRP-SEAT] TEST MRP 27 - seat 2.0000 | `b631542f-760e-4bcc-b9bc-4e03263e6dbe` |
| 27 | Transfer | WH/IN/00392 (P00007) | `80b0bbb1-59b7-42c5-a418-5138094fdf1f` |
| 27 | Stock Moves | P00007 TEST MRP 27 - seat 3.0000 | `6c9e9e1a-ad80-44b2-888a-76a361d31238` |
| 27 | Stock Moves | P00007 TEST MRP 27 - leg 10.0000 | `313a40c6-21fe-45b1-b43e-f53cffea35fe` |
| 28 | Repair Orders | WH/RO/00001 | `5596bd1f-7535-4d1b-901d-10a0aa72895f` |
| 28 | Repair Orders | WH/RO/00002 | `6c047877-23cc-4b9d-8929-02ec91e0e499` |
| 28 | Repair Orders | WH/RO/00003 | `8bc4bf53-e5e8-4e6e-8bd4-6506d5b87276` |
| 28 | Repair Parts | WH/RO/00001 add leg | `13c3440e-05fb-4e85-97ad-0c80d490c21d` |
| 28 | Repair Parts | WH/RO/00001 add seat | `63a5388b-480f-4fad-af95-088b8cbb530b` |
| 28 | Repair Parts | WH/RO/00001 remove seat | `fd6a87e3-ab51-4f72-8f12-2578d6db141b` |
| 28 | Repair Parts | WH/RO/00003 add leg | `0649c92d-70c0-45c8-99fc-42e8c2496cd8` |
| 28 | Transfer | WH/RO/00001 WH/TESTMO/00399 | `4ae9e621-1b66-42cb-b189-5e59a408700e` |
| 28 | Stock Moves | WH/RO/00001 [TEST-MRP-LEG] TEST MRP 27 - leg Done | `c23b168d-193d-4918-9ca4-165e72892523` |
| 28 | Stock Moves | WH/RO/00001 [TEST-MRP-SEAT] TEST MRP 27 - seat Done | `918a4db5-1302-4d9a-a63f-d71fbe11279e` |
| 28 | Transfer | WH/RO/00003 WH/TESTMO/00400 | `7a960d50-a644-4cb6-8684-6c6b079a5da0` |
| 28 | Stock Moves | WH/RO/00003 [TEST-MRP-LEG] TEST MRP 27 - leg Cancelled | `280a9325-751d-4f6a-8ada-648f458d50ea` |
| 29 | Maintenance Teams | TEST Maintenance 29 - team | `d7a2d972-d030-4fc8-9399-c3c5ee2ae770` |
| 29 | Equipment Categories | TEST Maintenance 29 - machines | `20c57aaf-18cb-49c5-964d-e4b2575b8d14` |
| 29 | Equipment | TEST Maintenance 29 - drill press | `4a648f9d-0272-41a8-b098-d03c7c43cd27` |
| 29 | Maintenance Requests | TEST Maintenance 29 - the drill wobbles | `e2c764af-b34a-45af-a9d3-3267e0c24e8e` |
| 29 | Maintenance Requests | TEST Maintenance 29 - no equipment | `858486f7-fb81-47f5-a714-b33a51942154` |
| 30 | Projects | TEST Project 30 - office move | `07eee8d5-f3f5-4fab-ba04-3154b68bc15e` |
| 30 | Projects | TEST Project 30 - no timesheets | `0d87261b-8a23-4b88-aecb-15d1e9248ca0` |
| 30 | Task Stages | TEST Project 30 - To Do | `15b89f98-51f9-49e6-b1a2-2c02d1f9df17` |
| 30 | Task Stages | TEST Project 30 - Doing | `9ceaf457-fac0-4f4e-a094-cc9f8d4657a1` |
| 30 | Tasks | TEST Project 30 - pack the boxes | `058a5cf9-2a5e-42ba-b0e7-3d573916f1c2` |
| 30 | Tasks | TEST Project 30 - a task in a project with no stages | `d59d77d6-d3c9-427d-a351-017826867416` |
| 30 | Tasks | TEST Project 30 - no project | `10e3cb2e-889c-4a11-b284-678c31ff131e` |
| 30 | Analytic Accounts | TEST Project 30 - office move | `ebf06046-fc3a-42be-a8a9-a18d5e8b980a` |
| 30 | Analytic Accounts | TEST Project 30 - no timesheets | `3d04d117-f979-4e3d-a6b1-2bfa8f5427fd` |
| 31 | Analytic Lines | TEST Timesheet 31 - packing | `e8f90709-d28a-4bda-8847-95efc32006e4` |
| 31 | Analytic Lines | TEST Timesheet 31 - planning | `744aa55f-8a91-4968-86db-00dafd788010` |
| 31 | Analytic Lines | TEST Timesheet 31 - loading the van | `a246a9d1-e42c-4604-b645-67182a9e25b0` |
| 31 | Analytic Lines | TEST Timesheet 31 - budget review | `6db6213c-1cb4-4434-a7d1-70ecb111105b` |
| 31 | Analytic Lines | TEST Timesheet 31 - unpacking | `85b1e23f-cd0f-40fa-a88d-dc795a52bb53` |

79 records.

## By module

| Module | Built | Tested (API) | Failed | Not built | Waiting for me |
|---|---|---|---|---|---|
| Analytic Accounting | 2 worksheets, 2 workflows, 3 views | 8 pass | 0 | plans worksheet, distribution on lines, shipped accounts | 1, 3, 4, 5, 9 |
| Manufacturing | 5 worksheets + 2 controls on Stock Moves, 12 workflows, 4 buttons, 1 rule | 19: 15 pass, 4 fixed | 0 left | work orders, partial produce, kits, valuation | 1, 2, 3, 5, 7, 8, 9 |
| Repair | 3 worksheets, 13 workflows, 5 buttons | 12 pass | 0 | Remove / Recycle moves, quotations, invoicing | 1, 2, 3, 5, 7, 9 |
| Maintenance | 4 worksheets, 2 workflows | 10 pass | 0 | recurrence, stages worksheet, figures | 1, 3, 4, 5, 7, 9 |
| Project | 4 worksheets, 2 workflows | 8 pass | 0 | project stages, milestones, sharing | 1, 3, 5, 7, 9 |
| Timesheet | 3 controls on Analytic Lines, 4 each on Tasks and Projects, 2 workflows (1 off), 2 views | 9: 7 pass, 2 fixed | 0 left | cost (no Employees yet) | 1, 3, 5, 6, 7, 9 |
