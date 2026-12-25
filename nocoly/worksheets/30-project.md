# 30 · Project — requirements, build and tests

| | |
|---|---|
| Odoo models | `project.project` · `project.task` · `project.task.type` (Task Stages) · `project.tags` (+ `hr_timesheet`'s analytic account on the project) |
| Odoo menus | Project › **Projects** · **My Tasks** / **All Tasks** · Configuration › **Task Stages**, **Tags** |
| Reference | **[19.0]** the source only: `addons/project/models/project_project.py`, `project_task.py`; `addons/hr_timesheet/models/project_project.py`. No tenant extract |
| Status | **Built and tested through the API on 15 Dec 2026** — 8 tests, all pass. **Not UI-verified** |
| Live | App **EMS**, new section **Project** `6b201c8f1d1b1d1d415e34a9`, at the foot of the menu (placement is the owner's) |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026, 00:43–00:47 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| Project | `project_project.py:87-155` | Name (required), Customer, Project Manager (default the user), Tags, Start Date, Expiration Date, Task Stages (`type_ids`), Tasks, Description, Active, Analytic Account (`account_id`, `:95`) |
| Its analytic account | `hr_timesheet/…/project_project.py:13-16`, `:132-150` | **Timesheets** (`allow_timesheets`) is on by default; a project made or switched to timesheets with no analytic account gets one made for it (`_create_analytic_account`), named after the project, for its customer |
| Task | `project_task.py:152-249` | Title (required), Project, Stage (the project's first stage by sequence), State — In Progress (default), Changes Requested, Approved, Cancelled, Done, Waiting (`:168`) — Assignees, Priority — Low, Medium, High priority, Urgent (`:154`), Tags, Deadline, Customer (the project's), Parent Task, Sub-tasks, Description |
| Task Stages | `project_task_type` | Name, Sequence, Folded, Projects (shared by the projects they name) |

## 2 · Fields

| Worksheet | Id | Fields and ids |
|---|---|---|
| **Projects** (`project_project`) | `6b201ca6a62994a5e39a4650` | *Name `6b201ca7050e3b2a11d0d7aa` · Customer `…d7ab` (→ Contacts) · Project Manager `…d7ad` (current user) · Tags `…d7ae` · Start Date `…d7b0` · Expiration Date `…d7b1` · Timesheets `…d7b2` (ticked) · Analytic Account `…d7b3` (→ Analytic Accounts) · Active `…d7b5` · Description `…d7b6` · **Tasks Stages** `6b201cae7b41a95eb722c296` · **Tasks** `6b201cbbe65be97d24838927` |
| **Tasks** (`project_task`) | `6b201cbb7b41a95eb722c2a8` | *Title `6b201cbbe65be97d24838925` · Project `…8926` (two-way) · Stage `…8928` (→ Task Stages) · State `…892a` — In Progress `1a0fd62f-fe75-4c8b-96fc-d9d11d2fa7b9` (default), Changes Requested, Approved, Cancelled, Done, Waiting · Assignees `…892b` (current user) · Priority `…892c` — Low priority `41d1300f-6260-40dd-9a96-fff52be01f1e` (default), Medium, High priority, Urgent · Tags `…892d` · Deadline `…892f` · Customer `…8930` (form default the project's) · Parent Task `…8932` · **Sub-tasks** `…8933` · Description `…8935` |
| **Task Stages** (`project_task_type`) | `6b201caee65be97d2483891a` | *Name `6b201cae7b41a95eb722c292` · Sequence `…c293` · Folded `…c294` · Projects `…c295` (two-way, several) |
| **Project Tags** (`project_tags`) | `6b201c947b41a95eb722c287` | *Name `6b201c94e65be97d2483890f` (unique) |

**The Timesheet module (31) adds** Allocated Time and Time Spent to Tasks and Projects. No existing worksheet changed
(relations to Contacts and Analytic Accounts are one-way; Contacts read unchanged).

## 3 · Automations and views — all published

| Workflow | Id | Does |
|---|---|---|
| **Projects: a project that tracks timesheets gets its analytic account** | `6b201cdfa7d279fdd1be704f` | when Timesheets is ticked (on creation or later) and Analytic Account is empty: an analytic account named after the project, plan Projects, its customer, active, set on the project |
| **Tasks: a task made without the form gets the form's defaults** | `6b201ce0a7d279fdd1be7078` | State In Progress, Priority Low priority; with a project: its first stage by Sequence and its customer, each only where empty |

Views: Tasks › **Tasks** `6b201d087b41a95eb722c2b2` (board by Stage, first) · **My Tasks** `6b201d08a62994a5e39a4660`
(Assignees = me) · **All Tasks** `6b201d086833155b66a63f27`. Projects › **Projects** `6b201d0ca62994a5e39a4662` (active,
first) · **Archived** `6b201d0c7b41a95eb722c2b4`.

## 4 · Not built now, and differences from Odoo

| What | Why |
|---|---|
| Odoo's default task stages for a new project | none are shipped as data for a new project; a project's stages are made by its users — the tests used two TEST stages |
| Project stages, milestones, project updates, collaborators and sharing, recurring tasks, task dependencies, personal stages, rating, email aliases | not in the core |
| Visibility (`privacy_visibility`) and portal access | HAP roles decide who sees what — the owner's |
| Stage picker limited to the project's stages | a picker filter needs a control save of Tasks (browser or hap-cli); the board groups by Stage, every stage shows |
| Closed states moving a task to a folded stage | Odoo keeps State and Stage separate too; no automation |

1. **The board shows every stage, not only the project's**; filter the board by Project to see one project's.
2. **A project's analytic account is made by a workflow** a few seconds after the save.

## 5 · Tests — 15 Dec 2026, 00:45–00:46 app time, through the API

| # | What | Expected | Result |
|---|---|---|---|
| 1 | TEST project *office move* with Timesheets ticked and a TEST customer | an analytic account *TEST Project 30 - office move*, plan Projects, active, set on the project | **Pass** — `ebf06046-fc3a-42be-a8a9-a18d5e8b980a` |
| 2 | TEST project *no timesheets* | no analytic account | **Pass** |
| 3 | Timesheets then ticked on it | an analytic account made and set | **Pass** — `3d04d117-f979-4e3d-a6b1-2bfa8f5427fd` |
| 4 | Two TEST stages on *office move* (sequence 1, 2) | the project's Tasks Stages lists both | **Pass** |
| 5 | Task with only Title and Project (*office move*) | State In Progress, Low priority, Stage *To Do* (sequence 1), the project's customer | **Pass** |
| 6 | Task in a project with no stages | defaults, no stage | **Pass** |
| 7 | Task with no project | State, Priority; the run does not stop | **Pass** |
| 8 | Each worksheet opens on its new view | Tasks board, Projects | **Pass** |

**8 tests, all pass.** Browser checks for the owner: the task board (columns, dragging a card), My Tasks.
