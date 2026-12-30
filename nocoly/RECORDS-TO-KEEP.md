# Records that must stay

**For every module owner: please list the records that your modules cannot work without, and count them yourself. You know them best.**
Asked by Li Wei on 29 December 2026. No hurry: before the first trial copy of EMS for a customer is early enough.

Nearly all records in EMS are our tests. One day they are cleared, and a customer's copy does not get them. But some records must stay, because the app itself needs them.

## Which records belong here

**A record belongs here when a normal function stops working after somebody deletes it.**

The stages of CRM are the best example. The buttons *New*, *Qualified* and *Proposition* look for the stage with that name, and *Won* looks for the stage that is ticked *Is Won Stage?*. When the stage is gone, the button finds nothing.

Such a record is usually

- looked for by a workflow, a button, a rule or an own screen: by its name, a code, a tick, a hidden key or its Record ID;
- or the default value of a field;
- or a choice that a form cannot be saved without, for example a unit, a currency or a journal.

Not here: tests, demos, and what a customer brings along (contacts, products, employees).

## The list

Please write into the lines of your modules, one line for each worksheet, and add lines as you need them.

| Module | Owner | Worksheet | Which records | How many | What stops without them | Locked |
|---|---|---|---|---:|---|---|
| CRM | Li Wei | Stages | *New*, *Qualified*, *Proposition*, *Won* | 4 | The four buttons on an opportunity, and the first stage of a new one | yes, 30 December. To archive one, unlock it first |
| CRM | Li Wei | Sales Teams | *Sales*, or one other active team | 1 | Opportunities and invoices take the first active team when their salesperson has none | no, workflows change this worksheet |
| Activities | Li Wei | Activity Types | *To-Do*, *Meeting*, *Maintenance Request* | 3 | To-dos of Inventory and Sales (by the hidden key `todo`), *Plan an interview* of Recruitment (by the name), the technician's to-do of Maintenance (by the Record ID) | yes, 30 December |
| Inventory | Li Wei | Locations | *Vendors*, *Customers*, *Inventory adjustment*, *Scrap*, *Production*, *Inter-warehouse transit*, *Inter-company transit* | 7 | Receipts, deliveries, counts, scrap and transfers between warehouses have no other side | no, workflows change this worksheet |
| Inventory | Li Wei | Routes | *Buy*, *Manufacture*, *Dropship*, *Replenish on Order (MTO)* | 4 | Workflows find them by their hidden key | no, workflows change this worksheet |
| Inventory | Li Wei | Operation Types, Stock Rules | *Dropship* and its rule | 1 + 1 | A vendor cannot deliver straight to the customer | no, workflows change these worksheets |
| Inventory | Li Wei | Stock Report | *Stock*, *Forecast*, *Product Routes* | 3 | The stock report, the forecast of a product and the routes of a product: each view finds its screen by this name | not yet |
| Contacts | Casimir | | | | | |
| Products | Casimir | | | | | |
| Sales | Casimir | | | | | |
| Invoicing | Casimir | | | | | |
| Point of Sale | hong (Travis) | | | | | |
| Purchase | hong (Travis) | | | | | |
| Manufacturing, Repairs, Maintenance, Fleet | not named yet | | | | | |
| Project, Expenses, Analytic Accounting | not named yet | | | | | |
| Employees, Time Off, Recruitment, Attendances | not named yet | | | | | |

A start for the other modules: the search of 28 December found some records that are looked for by name or code, see the second table of
[found-by-name.md](inventory-vs-odoo19/found-by-name.md). It did not look for the choices that a form cannot be saved without.

## Lock them, when no workflow changes them

Tick the records in the list, then *…* at the top right › *Lock*. Up to 1,000 at a time, and only administrators of the app can lock and unlock
([official page](https://help.nocoly.com/worksheet/record-operations/), 25 August 2026). Tested in the app "test" on 29 December:

| With a locked record | Result |
|---|---|
| Somebody changes or deletes it, by hand or over the API | Refused |
| Somebody ticks everything and deletes | The locked records stay, the others go |
| Somebody links a new line to it | Works, and roll-up fields go on counting |
| **A workflow step changes or deletes this one record** | **The run fails**, and the steps after it do not run |
| A workflow step changes or deletes many records at once | The locked one is left out without a message |

- So first see whether a workflow changes the record. If one does, do not lock it. A deleted record stays in the *Recycle Bin* of its worksheet for 60 days.
- A lock protects against mistakes only: an administrator can unlock the record and delete it.
- The list does not show which records are locked, and HAP has no filter for it. The page of the record shows a small lock.
- Not known yet: whether the lock goes along when the app is exported. The first trial copy will show it.

The checklist for a customer's copy is [TRANSFER-TO-CUSTOMER.md](TRANSFER-TO-CUSTOMER.md); this list belongs to its section 4, line *Records*.
