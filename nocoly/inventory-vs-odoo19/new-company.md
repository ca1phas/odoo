# A new company from zero, and what is still fixed in EMS

[Back to the overview](README.md). For Inventory only, read on 27 and 28 Dec 2026. The checklist for moving the whole app, for all modules, is [`../TRANSFER-TO-CUSTOMER.md`](../TRANSFER-TO-CUSTOMER.md). A customer gets a copy of EMS; such a copy
of EMS has not been made yet, so what the copy does is written here from the help pages and from the move of another app on 23 Dec.

## 1. What Odoo makes by itself, and what the copy has to bring along

When a company is made, Odoo makes its standard records by itself (`addons/stock/models/res_company.py`, `create`). EMS has no such step: these records come with the copy. **They must be in the file, and they must not be deleted**, neither in EMS nor at the
customer.

| Standard record | Odoo | EMS |
|---|---|---|
| The company | Made in the settings | The one record in *Companies* goes along and gets the customer's data |
| Places without a warehouse: *Vendors*, *Customers* (below *Partners*), *Inventory adjustment*, *Scrap*, *Production*, *Inter-warehouse transit*, *Inter-company transit* | *Vendors*, *Customers* and *Inter-company transit* come with the module; the others are made for every company | Seven records in *Locations*, and *Partners* above *Customers* |
| Routes *Buy*, *Manufacture*, *Dropship*, *Replenish on Order (MTO)* | Come with the modules | Four records in *Routes*, found by their hidden *System Route Key* (`buy`, `manufacture`, `dropship`, `mto`) |
| Operation type *Dropship* and its rule (*Vendors* to *Customers*) | Made for every company (`stock_dropshipping`) | One record in *Operation Types*, one in *Stock Rules* |
| The first warehouse | Made with the first company, with the company's name | None; the customer makes it, see below |
| Removal strategies | Records nobody edits | A fixed list of five in the field |
| Units, and packagings such as a box of 6 | Come with the module | *Units & Packagings* (Products) |
| Activity type *To-Do* | Comes with the module | One record in *Activity Types*, found by its hidden *System Key* (`todo`); two workflows of Sales still hold the record |
| Return reasons, scrap reasons | Scrap reasons start empty; return reasons do not exist in 19.0 | *Return Reasons* and *Scrap Reasons*: five return reasons may stay, our test records may not |
| Number series | One for each operation type and for scrap, starting at 1 | Autonumber fields that go on counting from our tests. **Reset them** (*More* beside the name of the worksheet › *Reset Auto Number*, [help page](https://help.nocoly.com/worksheet/control-autonumber/), 8 May 2026): *Transfers*, *Packages*, *Batch Transfers*, *Scrap*, *Reordering Rules*, *Putaway Rules*, *Stock*, *Stock Move Lines*, *Storage Capacity Lines*, *Landed Costs* |

**Left out of the copy, or emptied:** all our warehouses with their places, operation types, routes, rules and scan stations; *Transfers*, *Stock Moves*, *Stock Move Lines*, *Batch Transfers*, *Scrap*, *Stock*, *Stock Ledger*, *Lots & Serial Numbers*, *Packages*,
*Package History*, *Stock References*, *Reordering Rules*, *Putaway Rules*, *Storage Categories*, *Storage Capacity Lines*, *Package Types*, *Delivery Methods*, *Delivery Price Rules*, *Landed Costs* with its lines, *Label Prints*, *Label Sheet Rows*, *Screen Messages*.
The export takes a number of records for each worksheet, not a selection ([help page](https://help.nocoly.com/application/import-export/), 7 Jul 2026), so the standard records have to be separated from our tests in the copy. **How this is done best is not tested yet;** it
belongs to the trial move in part 8.

## 2. What the customer sets up, in this order

| | What | In EMS | Made by itself | In Odoo |
|---|---|---|---|---|
| 1 | **Company** | *Companies*: name, logo, address, country, numbers. Tab *Inventory*: *Shipping Policy* (as soon as possible, or all at once), *Replenishment Horizon* (365 days), *Days to Purchase*, *Security Lead Time for Sales* (days, empty = none), *Annual Inventory* (31 December). Leave *Email Confirmation* off | Logo and address stand on every print | The same, in *Settings › Companies* and *Inventory › Configuration › Settings*. There one also switches on functions (places, packages, lots, …); in EMS they are always on |
| 2 | **Accounts for the stock value** | *Companies*: *Valuation*, *Cost Method*, *Stock Valuation Account*, journals; the same on *Product Categories* (Casimir) | | The same |
| 3 | **Warehouses** | *Warehouses*: name, short name, address; steps in (1 to 3) and out (1 to 3); *Resupply From*; *Buy to Resupply*, *Manufacture to Resupply* | After about 25 seconds: five places, nine operation types (manufacturing and repairs too), routes, rules, barcodes and a scan station | The same, at once |
| 4 | **Operation types**, only where the standard does not fit | *Operation Types*: when goods are reserved, backorders, lots, automatic batches, what is printed at *Validate*, what must be scanned | | The same |
| 5 | **Shelves** | *Locations* below *Stock*: name, barcode, *Removal Strategy*, how often it is counted, *Replenishment Location*. Many at once by import | The path; the barcode is typed | The same |
| 6 | **Storage** | *Storage Categories* with *Storage Capacity Lines*, *Package Types*, *Putaway Rules* | | The same |
| 7 | **Products** | *Products*: unit, barcode, *Track Inventory*, *Tracking*, weight, volume, category, vendors with price and lead time, routes; dates for expiry | Variants | The same |
| 8 | **Contacts** | Vendors and customers | | The same |
| 9 | **Delivery** | *Delivery Methods*, each with a service product for its price; *Delivery Price Rules* | | The same. For a courier: its connection and account in the Integration Center first ([`../COURIERS-2026-12-31.md`](../COURIERS-2026-12-31.md#2-set-it-up-once-in-each-organization)) |
| 10 | **Reordering rules** | *Reordering Rules*: product, place, minimum, maximum, *Trigger* | The place, from the warehouse | The same |
| 11 | **Opening stock** | *Stock*: typed as a count and applied (*Apply*, *Apply All*); with lots, packages and owners | Movements and value | The same |
| 12 | **People** | Roles: *Inventory User*, *Inventory Administrator*, and the roles of the other modules | | Groups on the user |
| 13 | **Labels and prints** | The Word templates of the app: change them there when the customer wants another layout | | Prints are changed in Studio (paid) |

## 3. After the import, only for Inventory

- **The own screens** *Scan Screen*, *Product Availability*, *Stock Report*, *Traceability Report*, *Replenishment Information* and *What This Rule Does* hold ids of worksheets, views, options or buttons. They get new ids in a copy, so all have to be adjusted (`../TRANSFER-TO-CUSTOMER.md`, section 4). Odoo has nothing like it.
- **Timed runs**: see that these are switched on. Their hour stands in the start step of each workflow, in the time of the server.

| Hour | Workflow | What it does |
|---|---|---|
| 02:45 | *Old lines of long stock balances are added up* | Keeps long lists short |
| 05:10 | *Inventory - daily look for goods that no reordering rule covers* | Suggests lines in *Reordering Rules* |
| 05:30 | *daily replenishment run* | Orders for rules on *Auto* |
| 06:00 | *daily reservation run* | Reserves for transfers that wait |
| 06:15 | *lot expiry alerts* | Tells about lots that reach their alert date, with a to-do |
| 06:40 | *Every morning: when do the goods of waiting operations come* | Works out the sign *Forecast* of all waiting operations |
| every hour | *stock report sync* | Keeps the daily stock report right, and says when waiting operations get their goods |

- **Workflow Owner and Notify Others** of all workflows, **roles**, **workflow runs of the organisation**: see `../TRANSFER-TO-CUSTOMER.md`.

## What is still fixed

| | In EMS | Odoo | Change it? | Part |
|---|---|---|---|---|
| **Malaysian time** | 78 workflows add eight hours to find today's date: Casimir 48, Li Wei 24 (23 of them Inventory), hong (Travis) 6 | Date-times in UTC; "today" is the day in the user's time zone, planning uses the company's (`addons/resource/models/res_company.py`, `_get_company_tz`) | **Not yet.** It is right for Malaysia, Singapore, Hong Kong, China and Taiwan. Before the first customer elsewhere: one field *Time Zone* on the company, read by all these steps, in all modules together | Later |
| **RM** | 130 workflows write RM or MYR: Casimir 115, hong (Travis) 11, Li Wei 4. Inventory's three are *Inventory Sub - print labels*, *Add Shipping* and *Inventory - shipping cost of a validated delivery*. *Stock* › *Value* and the values and prices of products show RM too | A company has a currency, every document has its own | **Yes.** Inventory's three are done since 29 Dec: the currency of the order, else of the company (*Companies › Currency*, Casimir, 28 Dec). The rest belongs to Casimir and hong (Travis). No effect for a customer in Malaysia | 3B |
| **One company** | The workflows take the first record of *Companies*; Inventory's records do not carry a company | Several companies in one database, each with its own records | **No.** Decided on 28 Dec: one app for each company ([decision 1](README.md#decisions-for-the-module-owner)) | |
| **Routes *Buy* and *Manufacture* by their id** | *Inventory - Buy to Resupply switches the warehouse's Buy rule*, *Inventory - Manufacture to Resupply switches the warehouse's Manufacture rule*, and the rule *Inventory: Replenish asks for a vendor only when the goods are bought* on *Product Variants* | By a fixed external id | **Done** on 28 and 29 Dec: a hidden key on the route (decision 2), read by the two workflows and, through a hidden look-up of Casimir's, by the rule | 3A |
| **Place *Inventory adjustment* by its id** | *Inventory - count selected balances* and *Apply* | Kept for each company (`property_stock_inventory`) | **Done** on 28 Dec: a hidden link on each warehouse, filled by itself for a new one | 3A |
| **Place *Production* by its id** | *Inventory - Manufacture to Resupply switches the warehouse's Manufacture rule*; the other workflows find it by its type | Kept for each company (`property_stock_production`) | **Done** on 28 Dec: by its type, like the others | 3A |
| **Activity type *To-Do* by its id** | *Inventory - A cancelled sales order cancels its open deliveries*, *Sales - A delivery closed short gives the salesperson a to-do*, *Sales - An upselling opportunity gives the salesperson a to-do* | By a fixed external id (`mail.mail_activity_data_todo`) | **Done** on 28 Dec: a hidden key on the activity type, read by all three | 3A |
| **Records that are found by name** | See [`found-by-name.md`](found-by-name.md) | By record | **Done** on 28 Dec for Inventory's own | 3A |
| **The usual warehouse** | *Warehouses › Sequence* since 29 Dec: the smallest number is the usual one for the forms and for a purchase without *Deliver To*. A sales order takes the one of its salesperson (*Default Warehouses*) and none is guessed. A few workflows of Purchase, Manufacturing and Sales still take the oldest one (asked in `CLAIMS.md`) | The first of the list, which can be sorted; or the one set for the person | Done for Inventory. **To set up:** the *Sequence* of the warehouses, and a line in *Default Warehouses* for each salesperson | 3B |
| **Which place, when there are two of the type *Customer* or *Vendor*** | The workflows find these places by their type and take the oldest active one | The place of the contact, else the standard one | **Yes**, together with the places of a contact. **Done** on 29 Dec, for receipts, dropships, deliveries of sales orders and transfers made by hand | 3A |
| **1,000 numbers, 1,000 label lines, 300 transfers in a batch** | Limits of the workflows (200, 200 and 100 until 30 Dec) | None | **Done** on 30 Dec | 4 |
| **Hours of the timed runs** | In the start step of each workflow | An administrator changes them in the settings | **No.** An administrator of the app can change them there as well | |
| **kg, m³ and mm** | Written into 24 fields | A company chooses kg or lb, m³ or ft³ | **No**, as long as customers use the metric system | |
| **Number formats** (`SCRAP/`, `PACK/`, `REO/`, `BATCH/`) and one counter for all transfers | In the autonumber field of the worksheet | Records that an administrator can change; one counter for each operation type | **Later**, see [topic](missing-and-different.md#numbering). The prefix can be changed in the field | Later |
| **Barcode patterns** | Odoo's default patterns and GS1 stand in the code of the scan screen | Records that can be changed | **Later**, only for a customer with own patterns | Later |
| **Sizes of labels and paper** | Word templates (A4, Dymo, 2 × 7, 4 × 7, 4 × 12) and ZPL | The same sizes | **No** | |

No warehouse, customer, product or person is fixed in an Inventory workflow, rule, button, print or screen (27 Dec 2026: 211 worksheets, 800 rules, 338 buttons, the 1,323 workflows that are switched on, 36 Word templates).
