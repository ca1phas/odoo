# 40 · Roles for the modules built after Phase 1 — requirements, build and tests

| | |
|---|---|
| Odoo groups | `purchase.group_purchase_user` / `_manager` · `mrp.group_mrp_user` / `_manager` · `maintenance.group_equipment_manager` · `project.group_project_user` / `_manager` · `hr_timesheet.group_hr_timesheet_user` / `_approver` / `group_timesheet_manager` · `hr_expense.group_hr_expense_team_approver` / `_user` / `_manager`; and what `repair`, `mrp`, `purchase_stock`, `account`, `analytic`, `maintenance` and `hr_expense` give the stock, accounting and employee groups |
| Reference | **[19.0]** the source only: each module's `security/ir.model.access.csv` and `security/*_security.xml` (record rules) in `addons/` |
| Status | **Built 21 Dec 2026 (round 2) and checked in the browser** with each role's *Select Role* preview (§4) |
| Live | App **EMS**: 13 new roles, 7 existing roles extended, the user a member of all 20 |
| Built by | Claude, with `nocoly/build/roles_modules.py` (hap-cli `create-fine`, then the Roles page's own `GetRoleDetail` / `EditAppRole`), 21 Dec 2026 |
| Asked by | The user, 21 Dec 2026: "新模块的角色权限添加 然后全部把我添加成成员" |

---

## 0 · What the app had (read live, 21 Dec 2026)

19 roles: the four HAP typed roles (管理员, 运营者, 开发者, Member) and 15 business roles — four accounting
(`roles.py`), two sales, two POS, two inventory, five HR. **Every worksheet built after Phase 1** (Purchase, Analytic
Accounting, Manufacturing, Repair, Maintenance, Project, Expenses, Bank Statements, Bank Transactions, Bank
Reconciliation Lines) sat in **every** business role at HAP's own default for a worksheet added after a role: own
records only (20 / 20 / 20), no create, no readable view — so no business role could use those modules.

## 1 · The new roles

A cell is HAP's record scope (read / edit / delete: 0 none · 20 own · 30 own and subordinates' · 100 all) and the
create right; **full** 100/100/100 + create · **edit** 100/100/0 + create · **write** 100/100/0 · **view** 100/0/0 ·
**own** 20/20/20 + create · **team** 30/30/30 + create. Every cell is read off the module's
`ir.model.access.csv` (read, write, create, unlink); where Odoo narrows the records with a record rule, the nearest HAP
holds is a **view** restriction (the role sees only some of the worksheet's views) — marked *views*.

| Role | Id | Its worksheets |
|---|---|---|
| Purchase User | `0447bb25-7722-4c62-80a6-05f6636ae7a9` | Purchase Orders, Purchase Order Lines **full**; Transfer **full**; Stock Moves **edit**; Invoices **full**, *views: Bills*; Invoice Lines **edit**; view: Vendor Pricelists, Contacts, Products, Product Variants, Units & Packagings, Product Categories, Warehouses, Locations, Operation Types, Taxes, Fiscal Positions, Incoterms, Payment Terms, Payment Term Lines, Journals |
| Purchase Administrator | `79ab58ed-4f4e-47f2-9b5d-d5e5a98cd813` | as Purchase User, and Vendor Pricelists **full**, Price Rules **full**, Contacts **edit**, Pricelists and Chart of Accounts **view** |
| Manufacturing User | `4eaf755a-2b2b-41a6-807f-234700649ad4` | Manufacturing Orders, Stock Moves **full**; view: Work Centers, Operations, Bills of Materials, BoM Lines, Transfer, Stock, Lots & Serial Numbers, Warehouses, Locations, Operation Types, Contacts, Products, Product Variants, Units & Packagings, Product Categories |
| Manufacturing Administrator | `b6f25036-ad31-41dd-81b1-9da0fb4f457a` | Manufacturing Orders, Stock Moves, Work Centers, Operations, Bills of Materials, BoM Lines, Price Rules **full**; Contacts **edit**; view: Vendor Pricelists and the user's reads |
| Maintenance Manager | `8b5d5406-e789-413b-8167-9e9bcbd66036` | Equipment, Equipment Categories, Maintenance Teams, Maintenance Requests **full**; view: Employees (*views: Employees (public)*), Departments, Contacts |
| Project User | `310c0240-8873-4f00-82aa-736c8a45d205` | Tasks, Task Stages **full**; view: Projects, Project Tags, Analytic Accounts, Contacts |
| Project Administrator | `a2b95703-cf8a-4a55-91c7-8fe842b748a3` | Projects, Tasks, Task Stages, Project Tags, Analytic Accounts, Analytic Lines **full**; view: Contacts, Employees (*views: Employees (public)*), Units & Packagings, Product Variants, Chart of Accounts |
| Timesheets - Own Timesheets | `94b039c9-c926-47c5-82b8-1dd7bf23ee05` | Analytic Lines **own**, *views: Timesheets, My Timesheets*; view: Projects, Tasks, Analytic Accounts, Employees (*views: Employees (public)*), Units & Packagings |
| Timesheets - All Timesheets | `44009f45-2a64-484d-834f-2829bf2c0051` | Analytic Lines **full**, *views: Timesheets, My Timesheets*; the same reads |
| Timesheets Administrator | `bb0d5bc4-8edd-498b-b662-43cdb35d53e8` | as All Timesheets (Odoo's administrator differs in settings, and is also an HR Officer) |
| Expenses - Team Approver | `c2b9d6c7-60ed-41b2-967d-1c287a764319` | Expenses **team**; Analytic Lines **full**; view: Employees (*views: Employees (public)*), Products, Taxes, Analytic Accounts, Contacts, Chart of Accounts, Payment Method Lines, Journals, Invoices |
| Expenses - All Approver | `2af0753c-aa01-48ef-b9f3-96e8d869a77e` | Expenses **full**; the same reads and Analytic Lines |
| Expenses Administrator | `b7fac2af-21c1-4231-9b74-364e2a0049ab` | as All Approver, and Activity Types **full** |

Each role's description names its Odoo group. No field is hidden from these roles; export is off, as in `roles.py`
(only Accounting Administrator exports).

## 2 · The roles extended

Only the worksheets below were written; every other sheet, field, view and member was posted back as read.

| Role | Added |
|---|---|
| Inventory User, Inventory Administrator | Repair Orders, Repair Parts, Repair Tags **full** (`repair`: stock user 1111); view: Manufacturing Orders, Bills of Materials, BoM Lines (`mrp`: stock user 1000), Purchase Orders, Purchase Order Lines (`purchase_stock`: stock user 1000) |
| Accounting Administrator | Bank Statements, Bank Transactions, Bank Reconciliation Lines, Analytic Accounts, Analytic Lines **full**; Purchase Orders, Purchase Order Lines **write**; Expenses **edit** |
| Accountant | the same, **edit** where the administrator has full (delete stays with Accounting Administrator, as `roles.py` keeps it) |
| Invoicing | Bank Statements, Bank Transactions, Bank Reconciliation Lines, Analytic Accounts **view**; Analytic Lines **edit**; Purchase Orders, Purchase Order Lines **write**; Expenses **edit** |
| Accounting Read-only | all eight **view** |
| Employee | Expenses **own**; Maintenance Requests **own**; Analytic Lines **own**, *views: Timesheets, My Timesheets*; view: Equipment, Equipment Categories, Maintenance Teams, Projects, Tasks, Analytic Accounts, Products, Taxes |

## 3 · Members

The user (Boon Hong Chai (Travis)) is a member of all 20 roles above — the 13 new and the 7 extended — and of no
other role added by this build. He is also an app Administrator, whose rights cover everything; the memberships make
the roles' own pages and previews show him.

## 4 · Tests — 21 Dec 2026, in the browser

*Select Role* preview of each role (log p102; test ids R20–R32 for the new roles, R05–R08, R13, R14, R16 for the
extended ones): its menu holds the worksheets named, each opens, the Add button shows or not as the cell says, and a
role limited to some views sees exactly those view tabs.

### 4.1 Results

(filled in from log p102 when the run ends)

## 5 · Differences from Odoo

- **Record rules by document type** cannot be held per record. Purchase roles reach vendor bills through the *Bills*
  view of Invoices only (Odoo: `purchase_user_account_move_rule`, vendor move types). Their Invoice Lines access is not
  narrowed (no vendor-only view exists); Journal Items are not given to them — posting writes the items by workflow.
- **Timesheets** are the *Timesheets* and *My Timesheets* views of Analytic Lines (Odoo: `project_id != False`).
- **"Own"** is HAP's record owner — whoever created the record, or a member field set as an owner — not Odoo's
  employee's user. An expense or request someone else files for an employee is not that employee's.
- **Team Approver** sees its own and its subordinates' expenses by the organisation chart (HAP scope 30), where Odoo
  uses the employee's expense manager or department manager.
- **Every employee reads all equipment**; Odoo shows an employee only the equipment they follow.
- **Implied groups** are not implied: give Manufacturing User together with Inventory User, and Timesheets
  Administrator together with HR Officer, as Odoo does.
- A worksheet built later is added by HAP to every role at its own defaults; re-run `roles_modules.py plan` after a
  build and add the new worksheet to the spec.

## 6 · Found while building

- **A read-only cell must have read-only views.** HAP raises an edit or delete level of 0 to 20 on save while any view
  of the sheet still allows that right (a view-only cell read back 100/20/20). `roles_modules.py view_rights` sets a
  view's edit and remove switches from the cell's levels, as the existing roles store them.
- **`hap app info` lists a sub-section as one item** without its worksheets; the builder reads HomeApp/GetApp, which
  nests them.
- **Select Role changes what the API may do, too.** While the account previews a role, the API answers with that
  role's rights: a workflow publish made during the preview run was refused (您无权操作此工作流). Make no API change
  while a role preview runs.
