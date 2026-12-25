# 44 · Role permissions of the whole app — plan of 25 December 2026

| | |
|---|---|
| Asked by | Travis, 25 Dec 2026: a role plan for "每一张worksheet 全部整个app"; then "把这个计划upload去 github 然后跟着你的计划设置 添加一个 CEO 之类的" |
| Status | Plan approved; the settings are being made on the evening of 25 Dec 2026. Please leave the roles alone until the claim in `CLAIMS.md` is gone. |
| Page | `nocoly/artifacts/ems-role-plan/index.html` (opens with a double click, in Chinese): every worksheet by every role, one role at a time, pages, buttons. Data: `data.json` beside it |
| Every setting | `nocoly/build/roles-2026-12-25.json`: per role each setting that changes, before and after. This is also the way back |
| Reference | [19.0] `security/ir.model.access.csv` and implied groups in `addons/`, and the owner's decisions of September (`DECISIONS.md`); how the older roles were made: `40-module-roles.md` |

**No role limits anybody yet.** The settings count from the day a colleague is given a role of this list and nothing more. That
is Travis's decision; this work adds and removes no members.

## 1 · What was read

204 worksheets (test tables and *Operation Deck* left out), 26 pages, 30 roles: 6,120 cells. A cell is what really counts: the
role's right **and** the worksheet's own switch (New is off on 30 worksheets, Delete on 122). 93 cells change, 64 of them
in the default role *Member*.

## 2 · New role: CEO

Sees 200 worksheets with all their views, 24 pages (not *Settings* and *MyInvois Setup*) and the 16 pages of the Operation Deck.
Adds, changes and deletes nothing, except own *Activities* and *Accounting Reports* (a report is made by adding it, as for
*Accounting Read-only*). Buttons open: *Approve Order* on purchase orders, *Approve* and *Refuse* on expenses, *Approve*,
*Validate* and *Refuse* on time off and allocations (these show only to the approver named on the request), and the buttons that
only jump to a list. Closed: *Employee Versions* (contracts, wages), *Personal Stages*, *Number Sequences*, *Number Tickets* and the
63 private fields of *Employees*, as for every role but *HR Officer*. For own time off and expenses the person also gets *Employee*.

## 3 · Tightened

| Worksheet | Role | Becomes | Why |
|---|---|---|---|
| 64 worksheets, 6 pages | Member | 4 worksheets: *Contacts*, *Products*, *Product Variants* (see), *Activities* (own) | People without a job role saw every order, lead and stock line and could add taxes and warehouses |
| *Bank Accounts* | Purchase Administrator | see | Vendor bank details are changed by finance only |
| *Vendor Pricelists* | Inventory Administrator | see | Purchasing and the product manager keep vendor prices |
| *Price Rules* | Purchase Administrator, Manufacturing Administrator | see | Sales prices belong to the sales manager and the product manager |
| *Analytic Lines* | Expenses - Team Approver, Expenses - All Approver, Expenses Administrator | see | An approver needs no right to change other people's hours and costs |

## 4 · Opened

| Worksheet | Role | Becomes | Why |
|---|---|---|---|
| *Packaging Barcodes*, *Units & Packagings* | POS Cashier, POS Manager | see | A pack can be scanned at the till |
| *Scrap* | Manufacturing User, Manufacturing Administrator | see, add, change | Material scrapped in production can be booked |
| *Activities* | Maintenance Manager | own records: see, add, change | Activities can be planned on a maintenance request |
| *Activity Types* | Maintenance Manager | see | Needed to plan an activity |
| *CRM Tags*, *Contact Tags* | Salesperson - Personal Pipeline | see, add, change | Tags are made while working, as in Odoo |
| *Sources*, *Mediums*, *Employment Types* | Recruiter | see | Applicants and jobs use them |
| *Vehicles* | HR Officer | see | The employee form names the vehicles |
| *Transfers*, *Stock Moves* | Accounting Administrator, Accountant, Invoicing, Accounting Read-only | see | To see whether goods came in before a bill is paid |

## 5 · What was made on 25 December

New views and pages are closed to every role until somebody opens them; new buttons are open to everybody who can open the record.

| Operation Deck page | Roles |
|---|---|
| CRM | Salesperson - Personal Pipeline, Sales Manager |
| Sales | Salesperson - Personal Pipeline, Sales Manager |
| Point of Sale | POS Cashier, POS Manager |
| Purchase | Purchase User, Purchase Administrator |
| Inventory | Inventory User, Inventory Administrator |
| Repairs | Inventory User, Inventory Administrator |
| Manufacturing | Manufacturing User, Manufacturing Administrator |
| Maintenance | Maintenance Manager, Employee |
| Fleet | Fleet Manager |
| Invoicing | Accounting Administrator, Accountant, Invoicing, Accounting Read-only |
| Expenses | Accounting Administrator, Accountant, Invoicing, Accounting Read-only, Employee, Expenses - Team Approver, Expenses - All Approver, Expenses Administrator |
| Employees | HR Officer, Employee |
| Time Off | HR Officer, Time Off Officer, Employee |
| Recruitment | Recruiter |
| Project | Project User, Project Administrator, Timesheets - Own Timesheets, Timesheets - All Timesheets, Timesheets Administrator |
| Contacts | Member, Accounting Administrator, Accountant, Invoicing, Accounting Read-only, Salesperson - Personal Pipeline, Sales Manager, POS Cashier, POS Manager, Inventory User, Inventory Administrator, HR Officer, Recruiter, Fleet Manager, Purchase User, Purchase Administrator, Manufacturing User, Manufacturing Administrator, Maintenance Manager, Project User, Project Administrator, Expenses - Team Approver, Expenses - All Approver, Expenses Administrator, Product Manager |

CEO: all of them.

| New view or page | Roles |
|---|---|
| *Stages* › Archived | Sales Manager |
| *Sources* › Archived | Sales Manager |
| *Activity Plans* › Archived | Sales Manager, HR Officer |
| *POS Payments* › Unpaid Orders | POS Cashier, POS Manager |
| *Work Orders* › Open Work Orders | Manufacturing User, Manufacturing Administrator |
| *Work Orders* › Planning | Manufacturing User, Manufacturing Administrator |
| *Services* › All | Fleet Manager |
| *Analytic Lines* › Not Billed | Accounting Administrator, Accountant, Invoicing, Project Administrator, Timesheets - All Timesheets, Timesheets Administrator |
| *Activities* › Meetings Calendar | Salesperson - Personal Pipeline, Sales Manager |
| *Expenses Analysis* | Accounting Administrator, Accountant, Expenses - All Approver, Expenses Administrator |

| Worksheet | New button | Closed for |
|---|---|---|
| *Stages* | Archive, Unarchive | Salesperson - Personal Pipeline |
| *Sources* | Archive, Unarchive | Salesperson - Personal Pipeline |
| *Orders* | Remove Shipping | Accounting Read-only, Inventory User, Inventory Administrator |
| *Purchase Orders* | Print RFQ | Accounting Read-only, Inventory User, Inventory Administrator |
| *Transfers* | Create Repair | Salesperson - Personal Pipeline, Sales Manager, POS Cashier, POS Manager, Manufacturing User, Manufacturing Administrator, Purchase User, Purchase Administrator |
| *Stock Move Lines* | Delete Line | POS Cashier, POS Manager |
| *Manufacturing Orders* | Plan, Unplan, Duplicate, Update BoM | Inventory User, Inventory Administrator |
| *Invoices* | Debit Note | Accounting Read-only, Salesperson - Personal Pipeline, Sales Manager, Expenses - Team Approver, Expenses - All Approver, Expenses Administrator |
| *Journal Items* | Reconcile | Accounting Read-only |
| *Analytic Lines* | Delete Hours | Accounting Read-only, Salesperson - Personal Pipeline, Sales Manager, Expenses - Team Approver, Expenses - All Approver, Expenses Administrator |
| *Analytic Distributions* | Remove Share | Accounting Read-only |
| *Activity Plans* | Archive, Unarchive | Accounting Administrator, Accountant, Invoicing, Salesperson - Personal Pipeline, Purchase User, Purchase Administrator, Project User, Project Administrator |

A button that makes a record of another worksheet (*Create Repair*, *Debit Note*, *Create Bill*) is open only to roles that may add that record.

## 6 · What stays

- Delete: 122 worksheets have it off for everybody; else as before. No role gets a new right to delete, but the two POS roles may
  delete a payment of an order that is not paid yet, in *POS Payments* › Unpaid Orders only (POS-B13).
- Export: only *Accounting Administrator*. Import and public sharing: no role.
- Decided in September: *Accountant* may change *Journals*; the accounting roles may add *Orders*; *States* and *Contact Tags* belong to accounting.
- Private employee data: *HR Officer* only.

## 7 · Things to know

- A list that is opened to a role brings all its buttons open. Copy the closed buttons from a role that already looks at the list.
- The Operation Deck reads a list for a role only through a view the role may open, because the app keeps Odoo's record rules in
  views (private projects, bills only for purchasing, hours only for the timesheet roles).
