# 31 · Timesheet — requirements, build and tests

| | |
|---|---|
| Odoo model | `account.analytic.line` as a timesheet (`hr_timesheet`): a line with a project, a task and an employee |
| Odoo menus | Timesheets › **My Timesheets** · **All Timesheets** (the same model as Analytic Items) |
| Reference | **[19.0]** the source only: `addons/hr_timesheet/models/hr_timesheet.py`, `project_task.py`, `project_project.py`, `views/hr_timesheet_views.xml`. No tenant extract |
| Status | **Built and tested through the API on 15 Dec 2026** — 9 tests: 7 pass, 2 failed and were fixed. **Not UI-verified** |
| Live | App **EMS**: appended to **Analytic Lines** `6b20095c6833155b66a63998` (in the *Analytic Accounting* section, 26), **Tasks** and **Projects** (30). No section of its own (§4) |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026, 00:48–00:56 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| A timesheet | `hr_timesheet.py:62-81` | an analytic line with **Project** (required in the list, `hr_timesheet_views.xml:12`), **Task**, **Employee** (`hr.employee`), Date, Description, Quantity shown as *Time Spent* in hours |
| Account and unit | `:264`, `:309`, `:423-480` | the line is booked on the **project's analytic account**; the unit is the company's time unit (Hours); the partner is the project's customer |
| Amount | `:473-474` | **− hours × the employee's hourly cost** |
| Task | `project_task.py:38-42`, `:87-150` | Allocated Time; **Time Spent** = Σ its timesheets' hours; **Time Remaining** = allocated − spent (− sub-tasks'); Progress |
| Project | `project_project.py:32-35`, `:77-78` | Allocated Time, Time Spent (Σ its timesheets), Time Remaining |

## 2 · What was built

| Where | Control | Id | Notes |
|---|---|---|---|
| Analytic Lines | **Task** (`task_id`) | `6b201dbae65be97d248389af` | → Tasks, two-way |
| | **Project** (`project_id`) | `6b201dbae65be97d248389b1` | → Projects, two-way; form default: the task's project |
| | **Employee** (`employee_id`) — renamed **Timesheet User** 15 Dec 2026 | `6b201dbae65be97d248389b3` | **a member (HAP user), not an employee record** — the employee record is the relation *Employee* (`hr_employee_id`, 36); form default: the current user |
| | Analytic Account (existing, 26) | `6b20095da62994a5e39a4109` | form default added: the project's analytic account |
| Tasks | **Timesheets** · **Allocated Time** · **Time Spent** · **Time Remaining** | `6b201dbae65be97d248389b0` · `6b201dcda62994a5e39a4782` · `…4783` · `6b201dd87b41a95eb722c385` | Time Spent = Σ Quantity of its timesheets; Time Remaining = Allocated − Spent |
| Projects | **Timesheets** · **Allocated Time** · **Time Spent** · **Time Remaining** | `6b201dbae65be97d248389b2` · `6b201dd1050e3b2a11d0d869` · `…d86a` · `6b201ddaa62994a5e39a478e` | the same, over the project's timesheets |

All three worksheets are this run's own (26, 30); no worksheet from before the run changed.

| Workflow | Id | Does |
|---|---|---|
| **Analytic Lines: a timesheet takes its task's project and the project's analytic account** | `6b201ea07550ca82e62038a3` (v2) | on a line made, or its Task or Project changed: a task and no project → the task's project; then, with a project: the project's analytic account, its customer as Partner where empty, **Hours** as Unit where empty, the maker as Employee where empty |
| *ZZ obsolete – … (trigger condition stored wrong; replaced)* | `6b201de4a7d279fdd1be7ac4` | switched off and renamed (§5, test 2); **deleted 15 Dec 2026** (owner's word) |

Views on Analytic Lines: **Timesheets** `6b201e10050e3b2a11d0d89e` (lines with a project; Date · Employee · Project · Task ·
Description · Quantity, newest first) and **My Timesheets** `6b201e11a62994a5e39a47eb` (the same, Employee = me).

## 3 · Not built now

| What | Why |
|---|---|
| The amount (− hours × hourly cost) | there is no employee record to hold an hourly cost (Phase 7); timesheet lines carry Amount 0, so the project's analytic balance shows no labour cost |
| Timesheet grid / timer, validation, encoding in days, billing timesheets on sales orders (`sale_timesheet`) | not in the core |
| Time on sub-tasks counted in the parent, Progress | not in the core |

## 4 · Differences from Odoo

1. **Employee is a member field (a HAP user)**, not an employee — the brief's choice until Employees exist (Phase 7).
2. **No Timesheets menu of its own**: a HAP worksheet sits in one section, so the timesheet views live on Analytic Lines
   in *Analytic Accounting*. The owner's (close-out): leave them there, move Analytic Lines to a *Timesheets* section, or
   add a custom page.
3. **Project is not required** on a line: the same worksheet holds analytic lines that are not timesheets.
4. **The amount is 0** (above).

## 5 · Tests — 15 Dec 2026, 00:49–00:56 app time, through the API

TEST project *office move* (with its analytic account, 30) and its task *pack the boxes* (Allocated Time set to 10),
TEST project *no timesheets* (no customer).

| # | What | Expected | Result |
|---|---|---|---|
| 1 | Task and Project roll-ups after two lines (2 h on the task, 1.5 h on *no timesheets*) | task Time Spent 2, Remaining 8; project 1.5 | **Pass** |
| 2 | Timesheet workflow v1 on a line with only a Task, and one with only a Project | Project, account, unit, employee filled | **Fail, fixed** — nothing ran: the MCP stored the trigger's "Task **or** Project set" as **and**. Editing the trigger with hap-cli broke the draft (publish refused), so it was thrown away, v1 switched off and renamed *ZZ obsolete*, and a replacement built with no trigger condition (its paths check each case) |
| 3 | Replacement on a line with only a Project (TEST *budget review*) | the project's analytic account, Unit Hours, Employee; no Partner (the project has no customer) | **Pass** |
| 4 | Replacement on a line with only a Task (TEST *loading the van*) | Project, then the rest | **Fail, fixed** — Project filled, nothing more: a workflow's own write does not start it again. The task path now reads the project through the task and fills the rest itself |
| 5 | Task only, after the fix (TEST *unpacking*) | Project, analytic account *office move*, customer, Hours, Employee, today, Other | **Pass** |
| 6 | The task after 2 + 3 + 1 h | Time Spent 6, Time Remaining 4 | **Pass** |
| 7 | The project's Timesheets table and Time Spent | lists its lines | **Pass** |
| 8 | The analytic account *office move* | lists its timesheet lines; Balance 0 (no cost) | **Pass** |
| 9 | A unit written as a literal record id | — | **Found**: it stores as *Deleted*; the unit is fetched as a record and written from it (the first TEST line was put right by hand) |

**9 tests: 7 pass; 2 failed and were fixed.** *loading the van* was made before the second fix and keeps a project but no
analytic account — a TEST record to delete. Browser checks for the owner: entering time from a task's Timesheets table
(the form defaults chain Task → Project → Analytic Account), *My Timesheets*.

### Found while building

- **The MCP stores a trigger condition joined by "or" as "and"**; leave the trigger without a condition and test in the
  paths.
- **Saving a trigger (start) step with `workflow node save --type 0` broke every later step's reference** to it — the
  publish failed with warning 200. Do not edit a start step that way; `workflow rollback` throws the draft away.
- **A workflow's own write does not start it again**, even on a field it watches; do the follow-on work in the same run.
- **A relation set from a literal record id is stored as *Deleted***; fetch the record and write its `rowid`.
