# Inventory: Odoo 19 compared with EMS

28 December 2026. Asked for by Li Wei (Module Owner, Inventory): EMS Inventory shall be able to replace Odoo 19 Inventory completely, the paid functions too. So this list starts from Odoo and not from what we have built. Every menu, setting,
screen, button, filter, field, print, refusal, warning and automatic action of Odoo's Inventory was written down first, and then looked for in EMS. EMS was only read for it; nothing in the app was changed. Part 3A was built after it, on 28 and 29 December, part 3B on 29 and 30 December and part 4 on 30 December, part 5 without its bookings on 31 December; this list was brought up to date with each of them.

## Result

| Result | Items | Meaning |
|---|---|---|
| **Same** | {{S}} | EMS does the same. The list names the test that shows it; {{E_NO}} have no test yet |
| **Different** | {{D}} | The function is there and works in another way, or stands in another place |
| **Missing** | {{N}} | Not in EMS |
| **Other module** | {{O}} | It belongs to Products, Sales, Purchase, Invoicing, Contacts, Manufacturing or Maintenance. {{THERE}} are there, {{NOTTHERE}} are not there or were not compared: [list](other-modules.md) |
| Not sure | 0 | Every open question was settled in the source, in the app or in the tests |
| **All** | **{{REAL}}** | {{TECH}} more are technical (a *Discard* button, the label of a unit) and are not counted |

What to do with the {{D}} + {{N}} items that are different or missing (a proposal, except where the list says "decided"):

| | Items |
|---|---|
| Part 3A: quantities, dates and documents as in Odoo (done on 29 December) | {{P3A}} left, and {{PWAIT}} that wait for Casimir or hong (Travis) |
| Part 3B: screens, reports and prints (done on 30 December) | {{P3B}} left, and {{PWAITB}} that wait for an answer |
| Part 4: higher limits (done on 30 December) | {{P4}} left |
| Part 5: couriers and tours (built on 31 December, [`../COURIERS-2026-12-31.md`](../COURIERS-2026-12-31.md); the bookings are tried when there is an account) | {{P5}} left |
| Part 5, only finding out: a cloud service for printers and scales | {{PSTUDY}} |
| Part 6: barcode database, text messages, scan screen | {{P6}} |
| Part 7: Quality | {{P7}} |
| Delivery e-mail, a task of its own, switched off on purpose | {{POWN}} |
| Decided: one app for each company, so several companies in one app are not supported | {{PDEC}} |
| Later, when a customer needs it | {{PLATER}} |
| Leave as it is | {{PNO}} |

## The files

| File | What is in it |
|---|---|
| [`missing-and-different.md`](missing-and-different.md) | The {{D}} + {{N}} items by topic and importance. **Work from this one** |
| [`new-company.md`](new-company.md) | What a new company sets up from zero, and what is still fixed in EMS: what Odoo does, and whether to change it |
| [`found-by-name.md`](found-by-name.md) | Where a workflow, a rule or a screen finds a record by its name |
| [`not-tested.md`](not-tested.md) | The {{E_NO}} items that are called "same" without a test, for the acceptance test |
| [`other-modules.md`](other-modules.md) | The {{O}} items of other modules |
| [`tests.md`](tests.md) | The tests that are named as evidence |
| [`all-items.csv`](all-items.csv) | All items in one table, for a spreadsheet |
| [`source/`](source/) | The data behind these pages and the script that makes them, see [below](#keeping-it-up-to-date) |
| One file for each area, below | Every item with its place in Odoo's source, its place in EMS, the result, the difference and the evidence |

{{BYAREA}}

{{BYKIND}}

## Missing or different, by importance

### Importance 1: quantities, dates or documents, or a daily job that cannot be done ({{I1}} items)

{{RANK1}}

Not counted above, but part of the same work: records that a workflow finds by name or by a fixed id, see [`found-by-name.md`](found-by-name.md) and [`new-company.md`](new-company.md#what-is-still-fixed).

### Importance 2: the work takes longer, or information is missing ({{I2}} items)

{{RANK2}}

### Importance 3: comfort ({{I3}} items)

{{RANK3}}

### No need: leave as it is ({{I4}} items)

{{RANK4}}

## Decisions for the Module Owner

Li Wei decided on all six points on 28 December 2026.

1. **One app for each company.** This is a difference from Odoo, on purpose: Odoo keeps several companies in one database, **EMS does not support several companies in one app**. A customer with several companies gets one copy of the app for each of
   them, in the same organisation or in different ones. Inventory's records do not carry a company, nobody is limited to the records of one, and the workflows of all modules take the first record of *Companies*. What a customer gives up: goods
   that move from one company to another inside one system, one report over several companies, and people who switch between companies without changing the app. Casimir and hong (Travis) are asked in [`../CLAIMS.md`](../CLAIMS.md) whether they agree.
2. **The routes *Buy*, *Manufacture*, *Dropship* and *Replenish on Order (MTO)* are found by *System Route Key*,** a hidden field that *Routes* already has; no new field there. No workflow and no rule keeps the id of a record any more. The activity type
   *To-Do* gets a hidden key as well. (The decision of 27 Dec, "no key", was about the places of a warehouse; they are linked by record.)
3. **Everything that was found only now goes into part 3A.** The four fields on *Companies* and *Contacts* waited for Casimir's yes (request in [`../CLAIMS.md`](../CLAIMS.md)); Casimir added them on 28 Dec.
4. **Part 3 has two halves:** 3A changes quantities, dates and documents; 3B adds screens, reports and prints.
5. **RM is changed in part 3B,** after *Companies* has a currency (Casimir); done for Inventory's own workflows on 29 Dec. **Malaysian time stays** for now. Both are explained in [`new-company.md`](new-company.md#what-is-still-fixed).
6. **"Leave as it is" ({{PNO}}) and "later" ({{PLATER}}) stay as proposed,** except: charts for the age of the stock, negative stock, the average delay and the fill rate go into part 3B; many serial numbers at once on one line go into part 4; for
   printing by itself and for a scale, a cloud service was looked up on 31 Dec ([`../COURIERS-2026-12-31.md`](../COURIERS-2026-12-31.md#7-printing-by-itself-and-scales-what-is-possible-only-looked-up-nothing-built)), and nothing is built before Li Wei has decided; RFID is a [limit of the platform](#limits-of-the-platform).

## Limits of the platform

- **RFID readers** (P-067, P-068). A reader such as the Zebra RFD40 needs its driver in an app on the phone. HAP runs in the browser and in Nocoly's own app, and neither can load such a driver, so EMS cannot read tags. Barcodes, by a scanner that types
  like a keyboard or by the camera, work.

## How sure "same" is

| Evidence of the {{S}} items that are called "same" | Items |
|---|---|
| Seen on the screen by the sessions of Inventory, 25 Dec to 1 Jan (S-…) | {{E_S}} |
| Seen in the browser test of hong (Travis), 24 and 25 Dec (UF:…) | {{E_UF}} |
| Tried through the API only, not on the screen (A-…) | {{E_A}} |
| A rule or a setting that hong (Travis) tried in the browser on 24 Dec (N…) | {{E_N}} |
| Read in the settings, or seen in the run history of a workflow (the reordering of every morning at 05:30) | {{E_SET}} |
| **Not tested** ([list](not-tested.md)) | {{E_NO}} |

A field, a button or a screen counts as tested when a test used it. A refusal, a filter or something that happens by itself counts as tested only when somebody made it happen.

"Same" means that the function is there and did the right thing in the tests that are named. It does not mean that every combination was tried. The acceptance test (part 8) is still to come: many people at once, large numbers of documents, imported
data, a real phone and an iPhone, the same numbers as Odoo, and a move of the app to another organisation.

## What was compared with what

- **The free part of Odoo:** the source of Odoo 19.0 in this repository (`addons/`, last change of `stock` on 3 Dec 2026). Modules: `stock`, `stock_account`, `stock_landed_costs`, `stock_picking_batch`, `stock_fleet`, `stock_delivery`, `delivery`,
  `delivery_stock_picking_batch`, `delivery_mondialrelay`, `stock_dropshipping`, `stock_sms`, `stock_maintenance`, `product_expiry`, `barcodes`, `barcodes_gs1_nomenclature`, `purchase_stock`, `sale_stock`, `purchase_requisition_stock`, and the
  dashboard *Warehouse Metrics* (`spreadsheet_dashboard_stock_account`). The items were taken from these files by a script; for what happens by itself the methods were read.
- **The paid part:** its source is not public, so {{P_PAGES}} pages of Odoo's documentation for 19.0 were read on 27 and 28 Dec 2026 (Barcode, Quality, couriers, printers and scales). The links stand in [`p-paid-parts.md`](p-paid-parts.md). That Barcode, Quality
  and Shop Floor are paid stands on [Odoo's own comparison](https://odoo.com/blog/business-hacks-1/odoo-community-vs-odoo-enterprise-which-one-should-you-choose-for-your-business-2406) (27 Aug 2026).
- **EMS:** worksheets, fields, views, buttons, rules, prints, pages and charts as read on 27 Dec 2026, 23:19; the steps of all workflows as read on 27 Dec, 15:28, and the 30 workflows that were changed after it again on 28 Dec, 00:08.
- **Not compared:** what Manufacturing, Repair, the Point of Sale and the web shop add to Inventory (other modules); the general functions of the paid edition that have nothing to do with Inventory alone (Studio, Spreadsheet, Documents, Sign, the
  phone app, the production schedule); help texts; Odoo's demo data; technical models that no user sees.

## Keeping it up to date

The pages are made by a script, so never edit them. When something is repaired, change its line in [`source/items.jsonl`](source/items.jsonl): `result` to `S`, the new place in `ems`, the new test in `evidence`, `note` and `topic` empty. A new
test gets a line at the end of [`source/tests.jsonl`](source/tests.jsonl). Then run both, from the root of this repository:

```
python3 nocoly/inventory-vs-odoo19/source/build.py
python3 nocoly/inventory-vs-odoo19/source/build.py check
```

The first writes the pages and counts, the second checks links, tables and counts. The number of an item never changes, so it can be named in a commit, a request or a chat (for example C-285). Whose sheet it is decides who builds it
([`../MODULES.md`](../MODULES.md)).
