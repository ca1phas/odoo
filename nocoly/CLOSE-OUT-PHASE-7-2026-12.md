# Close-out — Phase 7, Human Resources (15 Dec 2026)

The owner's brief of 14 Dec 2026: build all of Phase 7 in EMS (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org Nocoly) —
Employees, Time Off, Recruitment, Fleet, then bridges into the existing modules — from Odoo's 19.0 source, one module at a
time, each tested before the next. Built 15 Dec 2026, 01:43–03:12 app time, through the Nocoly MCP and hap-cli. **Everything
was tested through the API only; nothing was checked in a browser.** The app went from 111 worksheets · 490 workflows to
**144 worksheets · 535 workflows**, 540 after the close-out below, 539 once the old time-off workflow was deleted, 536 once every ZZ obsolete item was deleted too, and 535 once *Deliver*'s orphaned step went (all recounted live, 15 Dec 2026).

## Done

| Module | Built | Tests | Hand-off |
|---|---|---|---|
| **Employees** | Section `6b202b267d1d8660ac2b8e4f`; 9 worksheets: Employees `6b202bb1a62994a5e39a4e6f`, Employee Versions `6b202bbd7b41a95eb722c7ad`, Departments `6b202b54050e3b2a11d0dcda`, Job Positions `6b202b61050e3b2a11d0dcea`, Employee Tags, Work Locations, Employment Types, Departure Reasons, Salary Structure Types; view *Employees (public)* `6b202da2a62994a5e39a4f83` (`hr.employee.public`); 11 workflows (Archive / Unarchive buttons, current version on change and nightly, coach follows manager, department's new manager, complete name, job title) | 14 — 11 pass, 3 failed and fixed | `worksheets/32-employees.md` |
| **Time Off** | Section `6b2031b61d1b1d1d415e394e`; 6 worksheets: Time Off `6b203231050e3b2a11d0deb0`, Allocations `6b203223a62994a5e39a4fee`, Time Off Types `6b2031c4a62994a5e39a4fc4`, Accrual Plans `6b2031db050e3b2a11d0de69` with Accrual Milestones `6b2031f4050e3b2a11d0dea5` as its subtable, Mandatory Days `6b2031e2050e3b2a11d0de73`; Time Off Approver on Employees; 14 workflows, 7 of them run by its buttons (count + checks + routing `6b2032949f49f7a967ff32db`, nightly accrual `6b2034c49f49f7a967ff4684`, 7 buttons) | 20 — 19 pass, 1 failed and fixed | `worksheets/33-time-off.md` |
| **Recruitment** | Section `6b203750fe722508bbb60059`; 7 worksheets: Applicants `6b2037886833155b66a649f8`, Recruitment Stages, Applicant Tags, Refuse Reasons, Degrees, Job Boards, Recruitment Sources (on CRM's existing Sources); recruitment fields on Job Positions; 6 workflows (defaults, hire / un-hire, Refuse, Restore, Create Employee, source name) | 11 — all pass | `worksheets/34-recruitment.md` |
| **Fleet** | Section `6b20392aaf1ecb1930825456`; 11 worksheets: Vehicles `6b20395fa62994a5e39a52d9`, Models, Manufacturers, Model Categories, Vehicle States, Vehicle Tags, Odometer Readings, Contracts `6b2039876833155b66a64c48`, Services, Service Types, Driver History; 9 workflows, 2 of them sub-processes (names, defaults, driver history, odometer from services, contract status, nightly expiry `6b203a51a7d279fdd1c03310`) | 11 — all pass | `worksheets/35-fleet.md` |
| **Bridges** | Appended (proved control by control): Analytic Lines + **Employee** (relation) `6b203c467b41a95eb722cc48`, Hourly Cost, Time Off; Equipment + Used By, Assigned Employee, Assigned Department. Vehicles + Driver (Employee); Employees + Equipment, Vehicles; Time Off Types + Timesheet Project / Task. 5 workflows: timesheet employee from its user, equipment owner, driver ↔ employee, approved time off → timesheet line (published); **timesheet cost — built, not published** | 9 — 8 pass, 1 not run | `worksheets/36-hr-bridges.md` |

**Changed on existing worksheets: only appended controls** — Analytic Lines 17 → 20, Equipment 15 → 18; Sources, Mediums,
Contacts, Tasks, Projects and Maintenance Requests unchanged (their relation snapshots aside). **No existing control or
workflow was edited; nothing was deleted.** Two misbuilt pieces of this run's own were renamed *ZZ obsolete*: the first
Archive workflow (`6b202c24a7d279fdd1bf41f8`, button shown in no view, never published) and a date formula on Employee
Versions (`6b202f0aa62994a5e39a4fb1`, hidden). **Both deleted 15 Dec 2026** (owner: "delete the other ZZ obsolete items too"), with the Archive button.

## Decisions taken — "accept all recommendations, publish the cost workflow" (owner, 15 Dec 2026)

Carried out the same day through the API; every write read back. **Still nothing was checked in a browser.**

| # | What was done | Tests | State |
|---|---|---|---|
| 1 | Cost workflow `6b203c8c9f49f7a9670037ec` **published** | TEST TS1 4 h × 50 → −200.00; new TEST TS2 2 h → −100.00 (the defaults workflow did not zero it) | **Done** |
| 2 · 4 | Roles **HR Officer** `e2090508-…`, **Employee** `e215d901-…`, **Time Off Officer** `f846c7b3-…`, **Recruiter** `27b54dfb-…`, **Fleet Manager** `89c639f6-…` — per-worksheet, **no members**. Nobody deletes records (administrators do). Employee, Time Off Officer and Recruiter see Employees only through *Employees (public)*, with Hourly Cost hidden; only HR Officer sees Employee Versions | read back: each role sees exactly its worksheets (17 · 9 · 8 · 11 · 13), no pages | **Done** — members are yours to add |
| 3 | Approve: status **and** the employee's *Time Off Approver* is you; Validate: status **and** you are one of the type's *Notify HR* — on Time Off and Allocations. The four lookups behind them were made **stored** (a display-only lookup never matches a button condition) | 4 cases × 2 worksheets, all as expected | **Done** — set a Time Off Approver on every employee and Notify HR on every type that needs an officer, or nobody can approve |
| 5 | Seeded 49 records: departure reasons 3, employment types 12, work locations 3 (the company's address), structure types 2, recruitment stages 6, refuse reasons 6, degrees 4, applicant tags 4, job boards 3, vehicle states 4, service types 2 | every field read back | **Done** — until the TEST records go, *New* and *TEST Recruit 34 - New* both have sequence 0, so a new applicant may get either |
| 6 | The four sections were already right after Project | — | **No change needed** |
| 7 | Maintenance Requests + **Employee** `6b207a76a62994a5e39a5f6c` (one-way; 13 → 14, Employees unchanged) | proof by signature | **Done**. Analytic Lines' member *Employee* `6b201dbae65be97d248389b3` is renamed **Timesheet User** (owner, 15 Dec 2026: "Accept your recommendations"; *User* was taken by `user_id`); pinned save, 20 controls compared, no other change |
| 8 | Companies + **Internal Project** `6b207c3d6833155b66a657d7` and **Time Off Task** `…657d9` (50 → 52); project *Internal* and task *Time Off* made and set on NOCOLY SDN. BHD.; new workflows *…recorded as time spent on the company's Time Off task* `6b207c88a7d279fdd1c24930` and *…no longer approved removes its time spent* `6b207ca0a7d279fdd1c24a33` (to the recycle bin, not permanent). The old one `6b203c94406cffbe8aa94a66` and the type's Timesheet Project / Task were first switched off / hidden and renamed *ZZ obsolete – …*, then **deleted** on your word ("delete the obsolete workflow and the two hidden fields"), to the recycle bins; nothing else used them | back to *To Approve* → line removed; *Approved* → 24 h on Internal / Time Off; *Cancelled* → removed | **Done** |
| 9 | Contracts buttons **Cancel** (any but Cancelled) and **Renew** (Running or Expired: a new contract from the day after expiry, one year), workflow *Contracts: the vehicle's renewal flags* `6b207acda7d279fdd1c23dda` (Odoo's rule: the latest-expiring contract not cancelled — past → overdue, under 30 days → to renew) | cancel the latest; renew; cancel the renewal; overdue path — 4/4 | **Done** |

## Decisions for me (as asked; answered above)

1. **Publish the timesheet cost workflow** (`6b203c8c9f49f7a9670037ec`, amount = − hours × hourly cost)? It writes Amount,
   which *Analytic Lines: a line made without the form gets the form's defaults* (`6b200985a7d279fdd1bd9654`) also writes
   (0 where empty, on a new line). Options: (a) publish it as is — the defaults one runs only on creation and fills only an
   empty Amount, so the cost wins on any later change; (b) also make the defaults one skip timesheet lines; (c) leave it off.
   **Recommend (a)**, then one browser test of a new timesheet.
2. **Roles for HR.** Nobody is in any role for the new worksheets (HAP's defaults apply). Who may see hourly cost, wages,
   versions, private details and departure fields? The *Employees (public)* view hides them only in that view. Options:
   (a) an *HR Officer* role with everything, and *Employee* roles that see only *Employees (public)* and their own time
   off; (b) keep HAP's defaults. **Recommend (a)**, with hourly cost and Employee Versions hidden from all but HR.
3. **Who approves time off.** Approve / Validate show by status for anyone who can edit. Options: (a) restrict Approve to
   the employee's Time Off Approver and Validate to the type's *Notify HR* officers, with button conditions on those
   fields; (b) a *Time Off Officer* role. **Recommend (a) + (b).** Also: should mandatory days bind officers too (Odoo: no)?
4. **Who manages recruitment and fleet.** Options: a *Recruiter* role (Applicants, Stages; Job Positions read) and a
   *Fleet Manager* role (all Fleet). **Recommend both**, members chosen by you.
5. **Seed Odoo's shipped configuration?** Departure reasons (Fired, Resigned, Retired), 12 employment types, work
   locations Home / Office / Other, structure types Employee / Worker; recruitment stages New … Contract Signed (hired),
   six refuse reasons, four degrees, job boards LinkedIn / Jobsdb / Indeed; vehicle states New Request, To Order,
   Registered, Downgraded; service types Omnium, Leasing; manufacturers (67). **Recommend yes** for all but the 67
   manufacturers (add as needed).
6. **Placement.** The four sections sit at the foot of the menu; new controls on Analytic Lines and Equipment sit where
   the API put them. **Recommend** Employees, Time Off, Recruitment, Fleet after Project, and a browser pass on the two forms.
7. **Member-based fields that could point at Employees** (each would be a new relation beside the member, as on Analytic
   Lines): Analytic Lines' member *Employee* (rename it *User*, Odoo's label — two controls are now called *Employee*);
   Maintenance Requests and Equipment's Technician / Owner; Repair Orders' Responsible; Tasks' Assignees; Projects'
   Project Manager. In Odoo only the timesheet and maintenance ones are employees; the rest are users. **Recommend**
   renaming the timesheet member to *User* and adding an employee to Maintenance Requests (Odoo's `hr_maintenance`); keep
   the others as users.
8. **Approved time off as time spent.** Built as one line per request on the type's Timesheet Project / Task. Odoo 19.0
   keeps the project and task on the **company** and writes one line per day, and removes them on refusal. Options:
   (a) add the two fields to Companies and set them on your company; (b) keep them on the type. Removing lines on refusal
   deletes records — **your call**. **Recommend (a)**, and removal on refusal.
9. **Contracts' status buttons and renewal flags.** Odoo's status bar is clickable and the vehicle's flags are computed.
   Options: add *Cancel* / *Renew* buttons and clear a vehicle's flags when its contracts are renewed. **Recommend yes.**
10. **Browser checks**: the employee form (versions table, Archive form with required fields, public view), the Time Off
    forms and *By Status* board, the Milestones subtable, the Applications board and Refuse form, the Vehicles board and
    form tables, and the workflow notices in the Workflow inbox.
11. **TEST records**: delete the list below when the checks are done.

## TEST records to delete

**Kept (user, 21 Dec 2026: "测试数据 不需要删").** The test data stays in the app; nothing listed below is deleted, and the steps that delete it are not run.

All are TEST data made by this run; contacts and the company used in tests were existing records, only read (Erin's Work
Contact and Alice's Related User point at them — those are TEST employees' fields). The TEST project, task and equipment of
Phases 5–6 received TEST lines and field values (listed in their own close-out).

| Worksheet: record | Row id |
|---|---|
| Departure Reasons: TEST HR 32 - resigned | `6c10d767-6181-4feb-8a53-1a5539b470e7` |
| Departments: TEST HR 32 - Head Office | `4663b869-5f29-4866-8697-906348d423e8` |
| Departments: TEST HR 32 - Sales | `96c9356c-e558-4371-bc19-b01ee8ae0be1` |
| Job Positions: TEST HR 32 - Engineer | `f5c548fd-2efa-4e4b-863f-cac7a8c26a27` |
| Employees: TEST HR 32 - Alice | `abd9909a-aa46-4e63-ad8d-9484e8afb097` |
| Employees: TEST HR 32 - Bob | `87cf921b-dc1f-47db-91a5-2f9467b9b578` |
| Employees: TEST HR 32 - Carol | `798dc6f3-9d17-47aa-acea-3c8fc233fc0e` |
| Employees: TEST HR 32 - Dave | `68c46e4a-f822-46bd-914e-e4d026c332c8` |
| Employees: TEST HR 32 - Erin | `f085e7ae-eeb6-41fb-9f7e-fb6b476ef737` |
| Employee Versions: TEST HR 32 - Carol 2027-01-01 | `55a6d18d-142e-471b-89be-a99cce91240c` |
| Employee Versions: TEST HR 32 - Carol 2026-12-10 | `2c22f9d8-a3b4-4e12-b5b5-49eb3e7c4c88` |
| Time Off Types: TEST TimeOff 33 - Paid (officer) | `d38994a4-919d-4dfe-b25a-196a9ad843bc` |
| Time Off Types: TEST TimeOff 33 - Paid (approver and officer) | `c11ed10f-f1f8-416b-b76d-771f59f79551` |
| Time Off Types: TEST TimeOff 33 - Compensatory (approver) | `1ba77b0d-5888-4c51-bdfe-e335a4555568` |
| Time Off Types: TEST TimeOff 33 - Extra (none needed, no allocation) | `3a140d15-08e6-4693-a527-a2b6ba5f4ec4` |
| Time Off Types: TEST TimeOff 33 - Negative allowed | `0653d384-fac1-4168-a824-0ec324068d98` |
| Allocations: TEST TimeOff 33 - Erin 10 days | `2194fba4-f478-43e9-b517-7a7770a94be1` |
| Allocations: TEST TimeOff 33 - Erin negative | `fe3bb12c-6920-4c2e-87ba-5ef163eca5bf` |
| Allocations: TEST TimeOff 33 - Alice 10 days | `c9ad1962-35a8-4700-b84d-f7f2fcb6312d` |
| Allocations: TEST TimeOff 33 - Alice both | `62d0928e-092f-49d8-8f33-2e7a3d8ab4f1` |
| Allocations: TEST TimeOff 33 - Alice approver | `63f346ae-3411-4642-85a8-3014d5b1c562` |
| Allocations: TEST TimeOff 33 - Dave accrual | `8d721aeb-e2d8-4016-8b74-186d20b112b6` |
| Mandatory Days: TEST TimeOff 33 - stock count (everyone) | `5f51b0a4-a855-4ced-bc1c-63e1c8e4091c` |
| Mandatory Days: TEST TimeOff 33 - head office audit | `3b04063b-70e3-46ac-bd14-968f7f0c2b61` |
| Accrual Plans: TEST TimeOff 33 - 2 days a month | `04857ae0-dc70-4063-af13-9408d9934503` |
| Accrual Milestones: TEST TimeOff 33 - monthly milestone | `be478c8e-fd4b-4a9c-9b3d-93151e2bebd6` |
| Time Off: TEST TimeOff 33 - count | `d3ba4a8c-84ff-4440-9c14-c774631eed64` |
| Time Off: TEST TimeOff 33 - count 2 | `fdb61f53-2376-4253-81c6-2aab3859fb75` |
| Time Off: TEST TimeOff 33 - count 3 | `058440e1-29b4-4ea6-8ee0-784c56127bf8` |
| Time Off: TEST TimeOff 33 - count 4 | `25af18d1-f4ba-4a03-ab91-35d4eddddbcf` |
| Time Off: TEST TimeOff 33 - half day | `285373a2-d7ab-4f69-925a-ab8cb705b5f2` |
| Time Off: TEST TimeOff 33 - too long | `56623d0f-2394-4191-8c85-fd577469c43b` |
| Time Off: TEST TimeOff 33 - three days | `69c3696a-dd10-43f5-add2-0ffcc4700be7` |
| Time Off: TEST TimeOff 33 - over the stock count | `b29c4347-f0c5-4fb9-86f9-17564dfd086c` |
| Time Off: TEST TimeOff 33 - Alice over the audit | `04569afe-d26b-4f2a-81ea-b94c2ebb9eab` |
| Time Off: TEST TimeOff 33 - Erin on the audit day | `f98e0361-5cfb-4230-8637-6fcb05ba4158` |
| Time Off: TEST TimeOff 33 - two approvals | `29d7ebd8-40aa-4ce3-a66d-8d2aec22e5b1` |
| Time Off: TEST TimeOff 33 - approver only | `dc49ef00-69c2-43a1-81ef-7dda813f0c0c` |
| Time Off: TEST TimeOff 33 - no validation | `818f1257-f4ed-45ff-af53-6b20506a39a1` |
| Time Off: TEST TimeOff 33 - into the negative cap | `57a63b42-1d6f-4d05-96ae-8314783d5036` |
| Time Off: TEST TimeOff 33 - past the negative cap | `4d33f877-0bfa-4940-b539-7346db484ace` |
| Recruitment Stages: TEST Recruit 34 - New | `a91d19a7-c6fa-4c06-9d8b-2af6f9b9170b` |
| Recruitment Stages: TEST Recruit 34 - First Interview | `b4b8d05b-1b8b-4af6-befa-29061f2c88b3` |
| Recruitment Stages: TEST Recruit 34 - Contract Signed | `33756584-acf9-4780-bf27-0fe09356dc22` |
| Refuse Reasons: TEST Recruit 34 - does not fit | `f869032f-1b42-459b-bff9-158bc65fb694` |
| Recruitment Sources: TEST Recruit 34 - LinkedIn for Engineer | `35284c45-71b0-4951-a611-6ff173d90723` |
| Applicants: TEST Recruit 34 - Frank | `38ed30a1-49eb-4768-a350-d54d888745db` |
| Applicants: TEST Recruit 34 - Grace | `7bc01d7f-0082-420b-8996-0c367b57fd29` |
| Applicants: TEST Recruit 34 - Henry | `d2da4877-0613-492b-8934-e67ae786c22b` |
| Employees: TEST Recruit 34 - Frank | `97ce6251-1258-4b41-989d-9b8b17e7391b` |
| Manufacturers: TEST Fleet 35 - Maker | `5ac90d96-eacc-4e50-b008-9cf7e76ba566` |
| Models: TEST Fleet 35 - Van | `dcdebeaf-9e56-46c0-804c-11e5a2427589` |
| Service Types: TEST Fleet 35 - Leasing | `34d6c027-b6a6-4b94-95c3-85577067e5f9` |
| Service Types: TEST Fleet 35 - Repair | `43e3be4e-53df-4690-83d3-916d5cec8609` |
| Vehicles: TEST-35-01 | `a38f9984-022d-49eb-9082-3fe33c4189c6` |
| Odometer Readings: TEST-35-01 1200 | `944a776a-6e06-42e2-bfb2-1a0b595618d0` |
| Services: TEST Fleet 35 - brakes | `17ebbe12-c07c-4b3c-a22f-35bac5fe8a51` |
| Contracts: TEST Fleet 35 - Leasing | `7c64ac6f-cf1b-43f8-bba6-2e438470cb13` |
| Contracts: TEST Fleet 35 - insurance ending soon | `9ad20d1a-80cf-4ed1-a7cf-a8c93367f650` |
| Contracts: TEST Fleet 35 - old lease | `fa04b91a-66c9-4d8e-aa38-8aceeeac8aa9` |
| Contracts: TEST Fleet 35 - next lease | `18b83704-f42e-426c-b17a-3339e503002e` |
| Contracts: TEST Fleet 35 - lapses tonight | `d72b1552-d5ff-4094-9f03-f7e2b12301d7` |
| Analytic Lines: TEST HR Bridges 36 - planning | `f1da73ad-2526-4462-bd44-a0756f4c5cc9` |
| Time Off: TEST HR Bridges 36 - three days off | `ea495bd5-6302-4620-bb40-4dc635207775` |
| Analytic Lines: Time Off: TEST HR Bridges 36 - three days off | `2534872e-1350-496a-b90b-671f8c1cbd2b` |
| Contracts: TEST Fleet 35 - Leasing (the renewal, 2027-01-02) | `c412582f-70d2-43fc-a2f3-1aa21761a0f4` |
| Allocations: TEST TimeOff 33 - who may approve | `614d22b7-1543-430e-9edd-b11dd0d003d9` |
| Analytic Lines: TEST HR Bridges 36 - TS2 | `18f4c111-4233-4d8f-beb2-6f248374d703` |
| Employee Versions (made by workflows for the TEST employees) | d53f224c-d518-429a-934c-2f0f8b301961, ca701900-1476-4a76-a990-d0a5e73f2bae, 5c057f88-1d14-4885-831e-bc1883543f4e, ef5989e0-e7c9-4f43-98be-9856a8326998, 88226e29-e473-4107-84d0-e1c5ecd69908, 55a6d18d-142e-471b-89be-a99cce91240c (+ the version of *TEST Recruit 34 - Frank*) |
| Odometer Readings (TEST-35-01; the second made by the TEST service) | 07d95d5c-5500-40bc-b6db-35d46e37f1dc, 944a776a-6e06-42e2-bfb2-1a0b595618d0 |
| Driver History (TEST-35-01; rows made by the workflow) | 357848bc-a700-45fc-bf9c-edb5060b8e71, e855aa1c-af3c-466a-869e-f020b8411ac5 and the later rows of the bridge test (5 rows in all on TEST-35-01) |

68 named records, plus the rows above made by workflows. The line *Time Off: TEST HR Bridges 36 - three days off* `2534872e-…` and its successor `cf30516d-…` were already removed by the new workflow in the decision-8 test (recycle bin). **Not TEST, keep:** the 49 seeded records, project *Internal*, task *Time Off*.

