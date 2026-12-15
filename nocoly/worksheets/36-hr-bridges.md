# 36 · HR bridges — requirements, build and tests

| | |
|---|---|
| Odoo modules | `hr_timesheet` (a timesheet's employee and cost) · `hr_maintenance` (equipment used by an employee or a department) · `hr_fleet` (a vehicle's driver as an employee; an employee's vehicles) · `project_timesheet_holidays` (approved time off recorded as timesheets) |
| Reference | **[19.0]** the source only: `addons/hr_timesheet/models/hr_timesheet.py:441-505`; `addons/hr_maintenance/models/equipment.py:9-97`, `hr_employee.py:7-13`; `addons/hr_fleet/models/fleet_vehicle.py:10-131`, `hr_employee.py`; `addons/project_timesheet_holidays/models/hr_leave.py`, `res_company.py`, `account_analytic.py` |
| Status | **Built 15 Dec 2026, 03:00–03:12 app time; tested through the API** — 9 tests: 8 pass, 1 not run, then run and passed at the close-out (§5). **Not UI-verified** |
| Built by | Claude, through the Nocoly MCP and hap-cli |

---

## 1 · What Odoo does [19.0]

| Bridge | Where | What it does |
|---|---|---|
| hr_timesheet | `hr_timesheet.py:441-505` | a timesheet's **Employee** is an `hr.employee`; on create or when hours, employee or account change, **amount = − hours × the employee's Hourly Cost** |
| hr_maintenance | `equipment.py:9-97` | equipment gets **Used By** (Department / **Employee** default / Other), **Assigned Employee**, **Assigned Department** (the other is cleared), Owner = the employee's user or the department manager's user, Assigned Date today; the employee shows its equipment |
| hr_fleet | `fleet_vehicle.py:10-131` | a vehicle gets **Driver (Employee)** and **Future Driver (Employee)**; choosing the employee makes its work contact the driver; choosing a driver picks the employee whose work contact it is when exactly one; the employee shows its vehicles. **Private Car Plate** is in `hr` itself in 19.0 (built in 32) |
| project_timesheet_holidays | `hr_leave.py`, `res_company.py` | approved time off writes timesheet lines on the company's **Time Off** task of its internal project, one per working day; refusal or cancellation removes them; in 19.0 the project and task are the **company's**, not the type's |

## 2 · What was built

| Where | Control | Id | Notes |
|---|---|---|---|
| **Analytic Lines** (existing — appended) | **Employee** (`hr_employee_id`) | `6b203c467b41a95eb722cc48` | → Employees, one-way. **Beside** the member field *Employee* (`employee_id`, `6b201dbae65be97d248389b3`), which is not changed, renamed or hidden; Odoo's alias `employee_id` is taken by it, so the new one is `hr_employee_id` |
| | **Hourly Cost** (`x_hourly_cost`) | `6b203c467b41a95eb722cc4a` | read-only; the cost the amount used |
| | **Time Off** (`holiday_id`) | `6b203c467b41a95eb722cc4b` | → Time Off, read-only; the request a line records |
| **Equipment** (existing — appended) | **Used By** · **Assigned Employee** · **Assigned Department** | `6b203c4a050e3b2a11d0e2ed` · `…e2ee` · `…e2f0` | Department / Employee / Other; Assigned Employee two-way (→ Employees › *Equipment*) |
| Vehicles (35) | **Driver (Employee)** · **Future Driver (Employee)** | `6b203c69050e3b2a11d0e301` · `…e303` | Driver (Employee) two-way (→ Employees › *Vehicles*) |
| Employees (32) | Equipment · Vehicles (tables) · Equipment Count · Cars | — | |
| Time Off Types (33) — **deleted 15 Dec 2026, §5** | **Timesheet Project** · **Timesheet Task** | `6b203c75e65be97d24839446` · `…9448` | where approved time off of the type is recorded (§4 › 3) |

**Proof of the appends** (control signatures, before and after): Analytic Lines 17 → 20, Equipment 15 → 18, only the new
controls; Tasks' and Projects' *Timesheets* and Maintenance Requests' *Equipment* differ only in their stored copy of the
target's controls (`relationControls`, the server describing the target — 27 › §2) — nothing else changed.

| Workflow | Id | State | Does |
|---|---|---|---|
| **Analytic Lines: a timesheet's employee from its user** | `6b203c8a406cffbe8aa949fc` | published | a line with a user in the member *Employee* (now *Timesheet User*) and no employee: the active employee whose Related User it is |
| **Analytic Lines: a timesheet's cost from the employee's hourly cost** | `6b203c8c9f49f7a9670037ec` | **built, validated, NOT published** | a timesheet (with a project) whose employee, hours or project changes: Hourly Cost = the employee's; Amount = 0 − hours × cost. **It writes Amount, which the existing *Analytic Lines: a line made without the form gets the form's defaults* (`6b200985a7d279fdd1bd9654`, Amount 0 where empty on a new line) also writes — the brief says such a workflow is not published.** Decision for the owner |
| **Equipment: who uses it, and its owner** | `6b203c8f9f49f7a967003811` | published | Employee: department cleared, Owner = the employee's Related User; Department: employee cleared, Owner = the manager's Related User; Assigned Date today |
| **Vehicles: the driver and the driver's employee follow each other** | `6b203c91406cffbe8aa94a41` | published | Driver (Employee) chosen → Driver = its Work Contact; a driver with no employee → the one employee whose Work Contact it is |
| **Time Off: approved time off is recorded as time spent** | `6b203c94406cffbe8aa94a66` | **deleted** 15 Dec 2026 (§5) | Approved, and the type has a Timesheet Project and Task: **one** timesheet line (once per request) — date = the start, hours = days × 8, project, task, employee and user, Time Off; the existing timesheet workflow (31) then books it on the project's analytic account in Hours |

## 3 · Tests — 15 Dec 2026, 03:08–03:12 app time, through the API

| # | What | Expected | Result |
|---|---|---|---|
| 1 | A TEST timesheet (*TEST HR Bridges 36 - planning*, 3 h on *TEST Project 30 - office move*) with the tester's member as Employee | Employee = *TEST HR 32 - Alice* (whose Related User the tester is) | **Pass** |
| 2 | Its amount with Alice's Hourly Cost 50 | − 150.00 | **Not run** — the workflow is unpublished and the server will not run an unpublished one (*未找到发布版流程*); Amount stays 0. The steps validate (0 issues) |
| 3 | Equipment *TEST Maintenance 29 - drill press*: Used By Employee, Alice | Owner = the tester (Alice's user), Assigned Date today | **Pass** |
| 4 | Then Used By Department, *TEST HR 32 - Head Office* | employee cleared; Owner = the manager's user (Bob has none: empty) | **Pass** |
| 5 | Vehicle *TEST-35-01*: Driver (Employee) = Erin (work contact a TEST contact) | Driver = that contact | **Pass** |
| 6 | Driver (Employee) cleared, Driver set to that contact | Driver (Employee) = Erin (the only employee with it) | **Pass** |
| 7 | Erin's Vehicles and Cars | 1 · 1 | **Pass** |
| 8 | A 3-day request of a type with a Timesheet Project and Task, validated | one line *Time Off: …*, 3 May 2027, 24 h, the project and task, Alice, Hours, the project's analytic account | **Pass** |
| 9 | The same request refused, then validated again | still one line | **Pass** |

**9 tests: 8 pass, 1 not run.**

## 4 · Differences from Odoo

1. **The cost workflow is not live** (above): timesheet amounts stay 0 until the owner decides.
2. **Two controls named *Employee* on Analytic Lines** — the old member and the new relation. Renaming the member
   (Odoo's `user_id` is *User*) is a change to an existing control — the owner's.
3. **Time off as time spent**: one line for the whole request (hours = days × 8) on its first day, not one per working
   day; refusal or cancellation does not remove it (that would delete records — the owner's); the project and task are set
   **on the time off type** (as Odoo did before 19.0), not on the company, so no existing record had to be changed.
4. **Equipment's owner follows only the new fields**; maintenance requests do not get an employee.
5. **Mobility card, unsubscribing old drivers, and a future driver's planning** are not built.

## 5 · Close-out — 15 Dec 2026 (owner: "accept all recommendations, publish the cost workflow")

**The cost workflow `6b203c8c9f49f7a9670037ec` is published.** Test 2 run: TS1 (Alice, cost 50) at 4 h → Amount −200.00,
Hourly Cost 50.00; a new TEST line TS2 `18f4c111-…` at 2 h → −100.00 — the defaults workflow did not zero it. **Pass.**

**Time spent on time off now uses the company** (19.0 `project_timesheet_holidays/models/hr_leave.py:28`):

| Built | Id | Notes |
|---|---|---|
| Companies + **Internal Project** (→ Projects) · **Time Off Task** (→ Tasks), one-way | `6b207c3d6833155b66a657d7` · `…657d9` | appended 50 → 52; Projects and Tasks unchanged |
| Project **Internal** · task **Time Off**, set on NOCOLY SDN. BHD. | `cc74706a-3cf3-4b87-afa7-04deb262643e` · `e46295ee-c778-4de4-91ac-e8ceb5a19cb4` | Odoo makes these per company; the project's workflows gave it an analytic account *Internal* |
| *Time Off: approved time off is recorded as time spent on the company's Time Off task* | `6b207c88a7d279fdd1c24930` | as the old one, but the project and task come from the employee's company, and types whose kind is *Worked Time* are left out |
| *Time Off: time off no longer approved removes its time spent* | `6b207ca0a7d279fdd1c24a33` | Status changes to anything but Approved: the request's lines go to the recycle bin (Odoo: refuse, cancel, back to confirm) |
| Old *…recorded as time spent* | `6b203c94406cffbe8aa94a66` | **deleted** 15 Dec 2026 on the owner's word ("delete the obsolete workflow and the two hidden fields") — workflow and both fields to the recycle bins, no other use found. Time Off Types' Timesheet Project / Task went with it (17 → 15; Projects and Tasks unchanged). Searched first: Time Off Types' rules and 3 views, and the 20 workflows on Time Off, Time Off Types, Allocations, Analytic Lines, Projects and Tasks — only the old workflow used them |

| # | Test (*TEST HR Bridges 36 - three days off*) | Expected | Result |
|---|---|---|---|
| 10 | Refused → To Approve | its old line removed | **Pass** |
| 11 | → Approved | one line, 24 h, Internal / Time Off | **Pass** |
| 12 | → Cancelled | the line removed | **Pass** |

**Maintenance Requests + Employee** `6b207a76a62994a5e39a5f6c` (→ Employees, one-way; 13 → 14, Employees unchanged),
Odoo's `hr_maintenance`. **Analytic Lines' member *Employee* is renamed *Timesheet User*** (owner, 15 Dec 2026; *User* is
already `user_id`'s name there) — pinned save of the name only, 20 controls compared, no other change.
