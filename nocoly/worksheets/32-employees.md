# 32 · Employees — requirements, build and tests

| | |
|---|---|
| Odoo models | `hr.employee` · `hr.version` (Employee Versions) · `hr.department` · `hr.job` · `hr.employee.category` (Tags) · `hr.work.location` · `hr.contract.type` (Employment Types) · `hr.departure.reason` · `hr.payroll.structure.type` · `hr.employee.public` (a view, not a worksheet) · `hourly_cost` from `hr_hourly_cost` |
| Odoo menus | Employees › **Employees** · **Departments** · Configuration › **Job Positions**, **Tags**, **Work Locations**, **Employment Types**, **Departure Reasons**, **Salary Structure Types** |
| Reference | **[19.0]** the source only: `addons/hr/models/hr_employee.py`, `hr_version.py`, `hr_department.py`, `hr_job.py`, `hr_employee_category.py`, `hr_work_location.py`, `hr_contract_type.py`, `hr_departure_reason.py`, `hr_payroll_structure_type.py`, `hr_employee_public.py`; `addons/hr/wizard/hr_departure_wizard.py`; `addons/hr/data/hr_data.xml`; `addons/hr_hourly_cost/models/hr_employee.py`. `reference/odoo-19.4/` has no HR extract |
| Status | **Built and tested through the API on 15 Dec 2026** — 14 tests: 11 pass first time, 3 failed and were fixed, then passed. **Not UI-verified**: no browser was used |
| Live | App **EMS** `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, new section **Employees** `6b202b267d1d8660ac2b8e4f`, at the foot of the menu (placement is the owner's) |
| Built by | Claude, through the Nocoly MCP and hap-cli 0.9.24, 15 Dec 2026, 01:43–02:10 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| Employee and version | `hr_employee.py:45-74` | `_inherits = {'hr.version': 'version_id'}`: an employee's job, department, work location, contract dates, wage, contract type, working hours and departure fields live on **hr.version**; the employee shows its **current version** |
| Current version | `hr_employee.py:534-552`; `hr_data.xml:163-170` | the latest version with `date_version <= today` (`order='date_version desc'`, active versions only), else the first; a **daily cron** recomputes it |
| Fields the employee keeps itself | `hr_employee.py:84-220` | Employee Name, Active, Company (required), Related User, Manager (`parent_id`), Coach, Work Phone / Mobile / Email, Work Contact, Private Phone / Email, Birthday, Emergency Contact / Phone, Tags (`category_ids`), Badge ID, **Private Car Plate** (in `hr` itself, `:216`) |
| Version fields | `hr_version.py:64-192` | Effective Date (`date_version`, required, default today), Employee Type — Employee, Worker, Student, Trainee, Contractor, Freelancer (default Employee, required), Department, Job Position, Job Title, Work Location, Departure Reason / Additional Information / Departure Date, Working Hours, Contract Start / End Date, End of Trial Period, Salary Structure Type, Wage (monthly), Contract Type |
| Job title | `hr_version.py:214-221` | follows the job position: a changed position sets the title to the position's name |
| Manager | `hr_employee.py:195` | **no default from the department** in 19.0 (no compute, onchange or JS — read the models, views and static code) |
| Coach | `hr_employee.py:821-829` | follows the manager when the coach is empty or was the previous manager |
| Department's manager | `hr_department.py:129-147` | changing it moves the department's employees who reported to the **old** manager (not the new manager himself) to the new one |
| Department | `hr_department.py:19-36, 82-98` | Department Name (required), Complete Name (`parent / name`), Active, Company, Parent Department, Manager, Members, Total Employee (count of **active** members), Note, Color |
| Job Position | `hr_job.py:14-65` | Job Position (required), Department, Company, Employment Type, **Recruiter** (`user_id`, default the user — in `hr` in 19.0, not `hr_recruitment`), Target (`no_of_recruitment`, default 1), Current Number of Employees, Total Forecasted Employees (= current + target), Job Description, Requirements, Sequence (10), Active |
| Archive with a departure | `hr_departure_wizard.py:29-133`; `hr_employee.py:1513-1556` | Departure Reason (required, first by sequence), Additional Information, Departure Date (required, default today); refuses *"Departure date can't be earlier than the start date of current contract."*; writes the three fields, sets the current version's Contract End Date, archives; archiving clears Manager and Coach on employees who pointed at the archived one. Unarchive clears the three fields (`:1519-1526`) |
| Configuration | `hr_employee_category.py:17-24` · `hr_work_location.py:12-20` · `hr_contract_type.py:12-15` · `hr_departure_reason.py:12-15` · `hr_payroll_structure_type.py:8-18` | Tags: Tag Name (required, unique *"Tag name already exists!"*), Color Index · Work Locations: Work Location, Cover Image (Home / Office / Other, default Office, required — Odoo's own label), Work Address (required), Location Number, Company (required), Active · Employment Types: name, Code, Sequence, Country · Departure Reasons: Sequence (10), Reason (required), Country · Salary Structure Types: name, Working Hours, Country |
| Public employee | `hr_employee_public.py:17-84` | a SQL view of the fields any employee may read: name, active, department, job position, job title, company, work address, work phone, work mobile, work email, work contact, work location, related user, working hours, manager, coach, direct subordinates (plus presence, avatar and similar display fields) |
| Hourly cost | `hr_hourly_cost/models/hr_employee.py` | **Hourly Cost**, monetary, on `hr.employee` (not the version), HR Officers only, default 0 |
| Shipped data | `hr_data.xml:57-180` | Departure reasons Fired, Resigned, Retired; 12 employment types (Permanent, Temporary, …); work locations Home, Office, Other; structure types Employee, Worker — **not seeded** (non-TEST data; decision for the owner) |

## 2 · Fields

`*` required. Every id is in `build/ids.json` under `<Worksheet>: <label>`.

| Worksheet | Id | Fields |
|---|---|---|
| **Employees** (`hr_employee`) | `6b202bb1a62994a5e39a4e6f` | *Employee Name (title) · Job Title · Job Position (two-way → Job Positions) · Department (two-way → Departments) · Manager · Coach (both → Employees) · Work Email · Work Phone · Work Mobile · Work Contact (→ Contacts) · Work Location (→ Work Locations) · *Company (→ Companies) · Related User (member) · Tags (→ Employee Tags, several) · *Employee Type (Employee default) · Hourly Cost (MYR) · Active (read-only; the buttons change it) · Badge ID · Private Email · Private Phone · Birthday · Private Car Plate · Emergency Contact · Emergency Phone · Departure Reason · Departure Date · Additional Information (the three read-only; the Archive button fills them) · **Current Version** (→ Employee Versions, read-only) and from it, read-only: Contract Start Date · Contract End Date · Wage · Contract Type · Salary Structure Type · Working Hours · **Employee Versions** (table) · **Direct subordinates** (table) · hidden: Coached Employees (the Coach relation's reverse), Previous Manager Ref (the coach workflow's memory) |
| **Employee Versions** (`hr_version`, hidden from the menu) | `6b202bbd7b41a95eb722c7ad` | *Effective Date (title, default today) · *Employee · Contract Start Date · Contract End Date · End of Trial Period · Wage · Contract Type (→ Employment Types) · Salary Structure Type · Working Hours (text, *Standard 40 hours/week*) · Active · Additional Note · hidden: Effective Day (the date as a day number, written by the workflow — §6) and *ZZ obsolete – Effective Day Number* (a date formula workflows cannot filter on) |
| **Departments** (`hr_department`) | `6b202b54050e3b2a11d0dcda` | *Department Name (title) · Complete Name (read-only, workflow) · Parent Department · Manager (→ Employees) · Company · Active · Color Index · Total Employee (roll-up: active members) · Note · Child Departments · Members · Jobs (tables) · hidden: Previous Manager |
| **Job Positions** (`hr_job`) | `6b202b61050e3b2a11d0dcea` | *Job Position (title) · Department · Company · Employment Type · Recruiter (member, current user) · Target (1) · Current Number of Employees (roll-up: active employees) · Total Forecasted Employees (formula) · Sequence (10) · Active · Job Description · Requirements · Employees (table) |
| **Employee Tags** · **Work Locations** · **Employment Types** · **Departure Reasons** · **Salary Structure Types** | `6b202b2c7b41a95eb722c78b` · `6b202b326833155b66a644fe` · `6b202b36050e3b2a11d0dcc7` · `6b202b39e65be97d24838df6` · `6b202b3de65be97d24838e12` | as §1 › *Configuration*; Working Hours is text (no Working Schedules worksheet) |

No existing worksheet changed: the relations to Contacts, Companies and Countries are one-way.

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Employees: a new employee gets its first version** | `6b202d30a7d279fdd1bf5347` | an employee made: Active ticked, Employee Type *Employee* where empty; with no version yet, a version effective today |
| **Employee Versions: the employee's current version** | `6b202d0aa7d279fdd1bf5188` (v5) | a version made, or its Effective Date, Employee or Active changed: stores its day number, then sets the employee's Current Version to the latest active version that has started, else the first |
| **Employees: update the current version each day** | `6b202d77a7d279fdd1bf57a7` + sub-process `6b202d84a7d279fdd1bf5824` | every night at 00:20: the same for every employee (Odoo's cron), so a future version becomes current on its day |
| **Employees: the coach follows the manager** | `6b202cd4a7d279fdd1bf4f79` | Manager set or changed: Coach = the manager when the coach is empty or was the previous manager |
| **Departments: a new manager takes over the department's employees** | `6b202d44a7d279fdd1bf545d` | Manager changed: the department's employees who reported to the previous manager (or to no one, when there was none) report to the new one, the new manager excepted |
| **Departments: complete name** | `6b202d5fa7d279fdd1bf55d2` | name or parent changed: *parent's complete name / name* |
| **Employees: the job title follows the job position** | `6b202d69a7d279fdd1bf564c` | Job Position set or changed: Job Title = the position's name |
| **Employees: a new employee gets its work contact** | `6b270906fde3866cd898eaca` (v4, added 20 Dec 2026) | an employee made, or its Employee Name, Work Email or Work Phone changed, while Work Contact is empty: a contact with its name, work email and phone (Active, Address Type *Contact*) is made and linked as Work Contact, as Odoo does. Added by the whole-app browser test (`TEST-RUN-2026-12.md` F08-1): posting an employee's expense needs it. Not yet tried through the applicant's *Create Employee* |
| **Archive** (button) | button `6b202c7de65be97d24838eee` → `6b202c7d37de72479d009b0e` (v2) | opens Departure Reason, Departure Date (both required) and Additional Information; no reason → a notice, nothing archived; no date → today; a date before the current version's Contract Start Date → a notice with Odoo's message, nothing archived; else the version's Contract End Date = the departure date, the employee archived, and Manager and Coach cleared on employees who pointed at it |
| **Unarchive** (button) | button `6b202c247b41a95eb722c7e2` → `6b202c247550ca82e620fc69` | asks *Unarchive this employee?*; Active ticked, the three departure fields cleared |
| *ZZ obsolete – Archive (steps placed wrongly; never published)* | button `6b202c246833155b66a645eb` → `6b202c24a7d279fdd1bf41f8` | the first build; its steps were chained wrongly (§7). Renamed, shown in no view, never published; **deleted 15 Dec 2026** with its button (owner's word), as was the hidden date formula on Employee Versions `6b202f0aa62994a5e39a4fb1` (13 → 12) |

Buttons: Archive is on while Active is ticked, Unarchive while it is not (tested per record, §5).

## 4 · Views

| Worksheet | View | Id | Filter | Shows |
|---|---|---|---|---|
| Employees | **Employees** | `6b202da2050e3b2a11d0de04` | Active | Name · Work Phone · Work Email · Company · Department · Job Title · Manager; quick filters Department, Job Position, Manager; the two buttons |
| | **By Department** | `6b202da27b41a95eb722c8cc` | Active | board by Department |
| | **Archived** | `6b202da2050e3b2a11d0de06` | not Active | with Departure Reason and Date |
| | **Employees (public)** | `6b202da2a62994a5e39a4f83` | Active | **Odoo's `hr.employee.public`**: shows only the public fields — name, job title, job position, department, company, manager, coach, direct subordinates, work email / phone / mobile, work contact, work location, related user, working hours, active. Hidden: hourly cost, badge, private email / phone, birthday, private car plate, emergency contact / phone, departure fields, tags, employee type, versions, current version, contract dates, wage, contract type, salary structure type |
| Departments | **Departments** · **Archived** | `6b202da87b41a95eb722c8ce` · `6b202da86833155b66a64692` | Active / not | Complete Name · Manager · Total Employee · Parent · Company |
| Job Positions | **Job Positions** · **Archived** | `6b202daba62994a5e39a4f8e` · `6b202dabe65be97d24838f84` | Active / not | Job Position · Department · Current · Target · Forecasted · Company |

**A view hides fields only in that view.** Who may see hourly cost, wages and versions is a role setting — the owner's
(close-out). Each worksheet keeps its *All* view.

## 5 · Tests — 15 Dec 2026, 01:56–02:09 app time, through the API

TEST data: departure reason *TEST HR 32 - resigned*; departments *TEST HR 32 - Head Office* and its child *TEST HR 32 -
Sales*; job *TEST HR 32 - Engineer* (Target 2); employees *TEST HR 32 - Alice, Bob, Carol, Dave* (in Head Office) and
*Erin* (job Engineer), all made through hap-cli with `--no-defaults` (as an API caller would). Buttons were run as their own
workflows (`hap workflow trigger <workflow> -s <row>`), after writing the fields the button's form would.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | A new employee (Alice) | Active, Employee Type Employee, one version effective today, Current Version set | **Fail, fixed** — Employee Type stayed empty (an option written by name is stored empty: written by its key now) and Current Version stayed empty: the version query failed with *NumberFormatException* on its sort (the MCP stored the sort without the field type) and then on **any comparison of a Date field** (§7). Rebuilt on a stored day number (v5). Erin, made after the fixes: **Pass** |
| 2 | Erin's job title | *TEST HR 32 - Engineer* | **Pass** |
| 3 | The nightly job, run by hand | every TEST employee gets its Current Version | **Pass** |
| 4 | The child department's Complete Name | *TEST HR 32 - Head Office / TEST HR 32 - Sales* | **Pass** |
| 5 | Head Office's Manager set to Alice (none before) | Bob, Carol, Dave report to Alice and are coached by her; Alice unchanged | **Pass** |
| 6 | Dave's coach set to Erin; Head Office's Manager changed to Bob | Carol and Dave → Bob; Carol's coach → Bob (was the previous manager); Dave keeps Erin; Bob keeps Alice | **Pass** |
| 7 | Carol: a version effective 2027-01-01 (Wage 5,000), then one effective 2026-12-10 (Wage 4,000) | Current Version 2026-12-10; Carol's Wage 4,000.00, Contract Start 2026-12-10 | **Pass** |
| 8 | Archive Dave with no reason | a notice; Dave still active | **Pass** |
| 9 | Archive Carol, departure 2026-12-05, contract start 2026-12-10 | refused, still active | **Fail, fixed** — the branch's date comparison stopped the run (§7); now compares the day difference with 0 — **Pass** |
| 10 | Archive Carol, departure 2026-12-20 | archived; her current version's Contract End Date 2026-12-20 | **Pass** |
| 11 | Archive Bob (Carol's and Dave's manager, Carol's coach) with no date | archived, Departure Date today; Carol's and Dave's Manager and Carol's Coach cleared; Dave's coach Erin kept | **Pass** |
| 12 | Unarchive Bob | active; reason, date and information cleared | **Pass** |
| 13 | Head Office's Total Employee and Engineer's counts after 10–12 | Total 3 of 4 members (Carol archived); Current 1, Target 2, Forecasted 3 | **Pass** (after the roll-ups were filtered to active employees, a pinned save on each worksheet: 13 controls compared, only the roll-up changed) |
| 14 | Buttons per record (server's check, view *Employees*) | Bob (active): Archive on, Unarchive off · Carol (archived): the reverse | **Pass** |

**14 tests: 11 pass first time; 3 failed and were fixed, then passed.** The *Employees (public)* view, the board, the
Archive form's required fields and the notices in the Workflow inbox are **browser checks for the owner**.

## 6 · Differences from Odoo

1. **The employee keeps its job, department, job title, work location, employee type and departure fields itself**;
   only contract details are versioned (dates, wage, contract type, salary structure type, working hours). Odoo versions
   all of them. A version is made by hand from the Employee Versions table; Odoo makes one from the employee form.
2. **Current Version is written by workflows** (on a version's change and nightly), not computed on read.
3. **Working Hours is text** — Working Schedules (`resource.calendar`) are not in the plan.
4. **A refused archive is a notice** to the person who pressed, not a dialog; the reason and date typed in the form stay
   on the record.
5. **Archiving clears Manager and Coach on archived employees too** (Odoo's search sees active ones only).
6. **A department's Complete Name updates when it or its parent's link changes**, not when the parent is renamed.
7. **No manager default from the department** — as 19.0; the brief's "manager default" does not exist there.
8. **Employees (public) is a view**; it hides fields from that view only. Real protection is role permissions.
9. **A version's "has it started" uses a stored day number** (days since 2000-01-01), because this server refuses Date
   comparisons in workflow conditions (§7).

## 7 · Found while building

- **`batch_create_process_nodes` chains every node without `prevNode` after the previous array item, inside branches
  too** — the first Archive build lost its structure (24 › *Found*). Give **every** node `prevNode`; inside a path,
  `prevNode` = the path alias. A misbuilt never-published workflow cannot be emptied (`rollback` refuses it), so it was
  renamed *ZZ obsolete* with its button shown nowhere.
- **A relation written as `{kind: "record", node: <get_single>}` stores the node's id as the value** (25 §7, also for a
  query step): write `{kind: "field", node, fieldId: "rowid"}` — the MCP then stores `nodeId` + `fieldValueId rowid`.
- **An option written by its name through the MCP is stored empty**; write the option's key.
- **The MCP stores a query's sort without the field type** — set it again with `save-search --sorts` and `controlType`.
- **A workflow condition on a Date field (type 15) fails the run with `NumberFormatException: For input string: ""`** —
  in a query (`conditionId 42`, against *now* or a computed date) and in a branch (the MCP stored `39`). The same
  condition on a Date-time (type 16) works in Teh Li Wei's lot expiry job. Compare numbers instead: a `dateDiff` compute
  step, or a stored day number. A hidden date formula (type 38) is not offered to workflow conditions at all.
- **hap-cli `save-search --condition` in the plain form stores a relation "is" as `9`**; the MCP's `33` is the one that
  matches. Send the stored form (`conditionId 33`, `conditionValues [{nodeId, controlId}]`), and send every condition —
  it replaces the list.
- **A self-relation made by `create_worksheet` gets a reverse control** on the same worksheet even with
  `bidirectional: false` (Manager, Coach, Parent Department); renamed to Odoo's names (Direct subordinates, Child
  Departments) or hidden (Coached Employees).
- **A button's form fields are made required in `writeControls` (`type 3`)**, saved with hap-cli
  `create-custom-action --btn-id … --config` round trip; the MCP cannot.
- **Roll-up filters** (`advancedSetting.filters`, a checkbox "is ticked" as `filterType 2`) need a pinned control save;
  the MCP cannot set them.

## 8 · Close-out — 15 Dec 2026 (owner: "accept all recommendations")

**Roles** (per worksheet, **no members**; nobody but administrators deletes):

| Role | Id | Sees |
|---|---|---|
| HR Officer | `e2090508-a3eb-4ae2-84b7-b83359359886` | all of Employees and Time Off (edit, add), Contacts and Companies (read) — the only one with Employee Versions and Hourly Cost |
| Employee | `e215d901-105c-48af-b1c2-0b3de37e8d6f` | Employees through *Employees (public)* only, Hourly Cost hidden; Departments, Job Positions, Work Locations, Employee Tags, Time Off Types, Mandatory Days (read); **own** Time Off and Allocations (read, edit, add) |
| Time Off Officer | `f846c7b3-f915-4ad0-b2c5-4e1508333722` | all of Time Off; Employees (public), Departments (read) |

"Own" in HAP is the record's owner — its creator — so an employee does not see a request HR made for them. Recruiter and
Fleet Manager are in 34 and 35. `create-fine` fills every unlisted worksheet with "own records"; such a worksheet has no
readable view, so it is not shown — existing roles read the same way. Each role read back: exactly its worksheets.

**Seeded** (Odoo's data): departure reasons Fired, Resigned, Retired; 12 employment types (Permanent … Employee, codes as
names, sequences 1001–1012); work locations Home, Office, Other at the company's address; structure types Employee,
Worker.
