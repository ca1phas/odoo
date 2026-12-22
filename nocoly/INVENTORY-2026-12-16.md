# Inventory: state and changes, 15–22 Dec 2026

**Module Owner, Inventory.** Written for the builders of the other modules: what changed in Inventory since
`STATE-2026-11-24.md`, what was removed, and what touches your module. Names only, no ids (`PARALLEL-BUILD.md`);
the Inventory owner keeps the full change list with ids and the test records.

The newest work comes first: *22 Dec 2026* below; everything after it is the state of 15–21 Dec.

## 22 Dec 2026: speed, and the remaining differences from Odoo 19

### What another builder needs to know

1. **Waiting transfers now reserve goods by themselves.** When a receipt, a return or an internal transfer is done, or
   a count finds more than before, the transfers waiting for those goods reserve them about 10–15 seconds later. The
   same is built for finished production, but not tested yet. The order is: operations assigned to that receipt, urgent, scheduled date, oldest. A daily run
   at 06:00 looks at every waiting transfer once. Your module does not have to call a reservation after a receipt.
2. **What is reserved stays reserved.** Check Availability only looks for the part that is missing. Unreserve frees
   everything that is not picked.
3. **Quantities are posted as typed.** A quantity typed on a detailed line is what Validate posts. If some lines are
   ticked *Picked*, only those are posted and the rest goes to the backorder question.
4. **Hidden fields that end in "(Service)" are used by the workflows.** Please do not remove or rename them, also where
   they sit on Products, Product Variants, Product Categories, Purchase Orders, Purchase Order Lines and Contacts.
5. **24 workflows are renamed "ZZ obsolete - …" and switched off** (the old package putaway with its 16 readers, the
   old daily reservation of one move, and similar). Nothing calls them; nothing was deleted.
6. Changes in other modules are listed as requests in `CLAIMS.md` (22 Dec).

### Speed

Seconds on test transfers in Kuantan and Shah Alam, measured from the click to the finished result.

| Action | Before | Now |
|---|---|---|
| Mark as To Do, one product | not measured | 3–6 |
| Mark as To Do, ten products | 21–41 | 7–10 |
| Validate, one product | not measured | 5–6 |
| Validate, ten products | 36–40 | 12–17 |
| Validate a Shah Alam receipt (putaway rules) | 87–114 | 6 |

### Reservation, picking and packing

- Two transfers confirmed at the same moment no longer keep the same goods: the first one keeps them, the other looks
  for other goods or waits. Goods counted away or taken by a forced transfer are replaced where there is other stock.
- Validate refuses goods that another transfer has already taken and says what to do (Check Availability).
- Operations in a packaging unit take whole packs where they fit. New on Product Categories: *Reserve Packagings*
  (only full packagings, or partial ones too, as in Odoo).
- Removal strategies FIFO, LIFO, FEFO, Closest Location and Least Packages tested again.
- Put In Pack: goods that go to different places are packed together and go to the first line's destination, with a
  message. New field *Package* beside *Package Type*: add goods to a package that is already there.
- Package numbers count per package type.

### Receipts

- Putaway of the whole transfer in one step: rules by product, category and package type; sub-locations (last used,
  closest); storage categories with limits by weight, product and package.
- Reception allocation as in Odoo: what arrives is shared over the waiting operations; *Assign* splits an operation
  when only a part arrives; new button *Unassign*; the allocation table is on receipts and internal transfers only.

### Vendors, replenishment and dates

- Vendor Pricelists got *Unit*, *Discount*, *Start Date* and *End Date*. The vendor and price are chosen as in Odoo:
  by quantity, dates, price and sequence, in the unit of the purchase line.
- Reordering Rules: *Deadline*, button *Order To Max*, and *Vendors of This Product* (price, minimum quantity, lead
  time). The daily run at 05:30 also refreshes rules with a manual trigger.
- Dates follow Odoo: a sales order's Delivery Date (or the product's lead time) and a purchase order's Expected Arrival
  set the Scheduled Date and Deadline of the transfer and its operations. A later change reaches the open transfers.

### Dispatch management (Odoo `stock_fleet`)

- Operation Types: *Dispatch Management* and *Docks*. It is on for the Receipts and Delivery types of Kuantan, Kuala
  Lumpur, Kuching and Shah Alam, and for those of a new warehouse.
- Batch Transfers: *Dock*, *Vehicle*, *Vehicle Category*, *Driver*, *End Date*, weight and volume with the used share
  of the vehicle's capacity. The goods of the batch go to, or leave from, the dock. A transfer that joins or leaves the
  batch follows.
- Views: Batches by Dock, Batches by Vehicle, Dock Dispatching (Gantt), Dispatch Calendar. The transfers of a batch are
  sorted by the customer's ZIP.

### Prints, labels and barcodes

- New or rebuilt prints: Picking Operations, Batch Transfer, Packages, Count Sheet, Reception Report Labels, Lot/Serial
  Label, Location Barcode, Operation Type Barcode. The Delivery Slip shows ordered and delivered quantities, the
  backorder, carrier, tracking, weight and the signature.
- All *Auto Print* options of an operation type now work on validation: delivery slip, return slip, reception report,
  reception report labels, packages, product labels, lot labels.
- Lot labels can carry a GS1 code (operation type option, off).
- Button *Sign* on deliveries: the signature prints on the slip.
- A new warehouse's operation types and locations get Odoo's default barcodes.

### Counts, reports and settings

- Companies › Inventory: annual count day and month, replenishment horizon, *Email Confirmation* (off).
- Every balance has a next count date, from the location's frequency or the company's annual day.
- *Email Confirmation* sends the customer the delivery slip when a delivery is done. It is built but switched off and
  **no e-mail has been sent yet**.
- Inventory at Date and Forecast are brought up to date every 15 minutes, and only for what changed. Both pages have a
  *Refresh* button.

### How it was tested

Through the API on test transfers, most of it several times, with the times recorded. **Not done yet:** one complete run
of every function after the last change, and a look at every changed screen on a computer and a phone. The result will be
added here.

## 15–16 Dec 2026: summary

On 15–16 Dec 2026 the Inventory module was checked field by field against Odoo 19: each field was tested on test
transfers in Kuantan, and the stock was put back afterwards. Unused objects were removed, the faults found were fixed,
unused Odoo options got working functions, and a barcode scan screen like Odoo's Barcode app was added.

Built and tested end to end:
- receive, deliver, internal moves, returns with return reasons;
- partial validation with the backorder question, cancel;
- lots, serial numbers and expiry dates;
- packages (nested, unpack, whole-package moves);
- multi-step routes (push and pull rules, lead times, cancelling the next steps, resupply between warehouses);
- reordering rules, including **Buy** (vendor RFQs, with Purchase);
- physical counts and scheduled counts;
- scrap (with re-ordering);
- batches and waves;
- putaway rules;
- reports (stock, moves, stock at a date, forecast, stock ledger);
- the delivery slip on validation;
- barcode scanning.

Field register: 496 fields, 164 of them with a recorded passing test. The others are mostly covered by the scenario
tests but were not recorded one by one.

## If you build another module, read this

1. **Removed** (all in recycle bins, restorable). Do not reference these names any more:
   - worksheets *Inventory Commands*, *Inventory Policies* and *Scan Requests*;
   - custom page *Barcode Scanner*;
   - workflow *Inventory - Scan Barcode*;
   - Transfer › *External Scanner*;
   - 90 hidden fields that nothing used (list at the end).
2. **Changed inside other modules.** Each one has a request in `CLAIMS.md`:
   - Purchase: see *Purchase* below;
   - Products: 5 new fields on the product's Inventory tab;
   - Roles: Inventory User and Inventory Administrator.
3. **Must stay** (the scan screen depends on them):
   - the hidden view *Barcode Data* on Stock Move Lines;
   - the *Barcode* worksheet and its *Scan Screen* field;
   - Stock Move Lines › *Scanned Quantity*, *Picked* and *Destination Scanned (Barcode)*.
4. **Claim Transfer before changing its fields.** Every field change rewrites Transfer's whole field set, so two
   builders changing Transfer fields at the same time lose each other's work. This happened on 14 Dec.

## Purchase (owner: see `MODULES.md`)

Changed on 15–16 Dec, with Li Wei's OK, so that purchase receipts behave as in Odoo 19 (`purchase_stock`):

| What | Where |
|---|---|
| The receipt is confirmed and reserved like a delivery: moves and receipt go to Waiting (moves get Reservation Date = now), then a new step "Reserve the receipt (as Sales does)" runs the reservation sub-process. The receipt now arrives Ready with its detailed lines, and putaway runs | flow *Inventory - Purchase Order creates Receipt* |
| The receipt is made on the order's new **Deliver To** (a receipt operation type). If Deliver To is empty, it uses Shah Alam: Receipts as before | same flow (a find step and a code step); new field Purchase Orders › *Deliver To* |
| Received = moves done into stock − moves done back to a vendor (Odoo `_prepare_qty_received`) | flow *Inventory - Received quantity to Purchase* |
| Confirm Order, Create Bill, Set to Draft and Cancel appear in every view; the order views hide the buttons that do not apply | Purchase Orders buttons and views |
| The Receipts table on the order shows Reference, Operation Type, Scheduled Date, Effective Date and Status (it showed "No visible fields") | Purchase Orders › Receipts |
| A backorder or a return keeps the purchase order and the order line | Inventory flows (Validate, create remaining moves, Create Return) |
| Two Transfer form rules: the purchase order link shows only when set, and is read-only (set by the order) | Transfer rules (Inventory) |
| Reordering rules on the Buy route create or fill the vendor's draft RFQ (one per vendor and Deliver To); each line links back through the new field Purchase Order Lines › *Reordering Rule*. Reordering Rules got *Vendor* and *Last Purchase Order* | flows *Inventory Reordering: Order* and *Inventory Reordering: Refresh Replenishment* (Inventory) |

Tested: two-part receipts with a backorder, returns, Received going up and down, a Buy rule filling an RFQ, and the
forecast counting a confirmed order's receipt once. The previous versions of the changed Purchase flows are kept in
their version history.

For the Purchase owner to review or fix (also in `CLAIMS.md`):
- where *Deliver To* sits on the order form, and its default (Odoo: the receipt type of the company's warehouse);
- whether *Reordering Rule* on order lines should be visible;
- **the open order does not refresh after Confirm Order.** The button writes a request and two background flows follow,
  so the user sees the old status until they reopen the order;
- the Purchase flows are named *Inventory - …*. They are Purchase's, so consider renaming them *Purchase - …*;
- (solved on 22 Dec) Validate on a Shah Alam receipt took about a minute because of the putaway step; now 6 seconds.

## Products (owner: see `MODULES.md`)

- New fields on the product's Inventory tab, for lot expiry dates (Odoo `product_expiry`):
  - Use Expiration Date;
  - Expiration Time, Best Before Time, Removal Time and Alert Time (days).
- A form rule shows the four day fields only when Use Expiration Date is ticked.
- A flow sets a new lot's dates from them.
- Please keep the fields, or move them in your layout as you prefer.

## Roles (App Administrator)

- Inventory User and Inventory Administrator now read all records of the new *Barcode* worksheet and its view.
- Inventory Administrator can also add, edit and delete stations.
- Both can read Stock Move Lines through the hidden view *Barcode Data*.
- Nothing else in the two roles changed (read back, and checked in Role Debug).
- Note for every builder: a new worksheet or view starts closed for custom roles (see `TRAPS-HAP-CLI-0.9.md`).

## New in Inventory

**Barcode scan screen.**
- Where: worksheet *Barcode* (Inventory › Operations), one record per warehouse. Open a record to scan. Its field
  *Scan Screen* is a custom field: a React screen that reads and writes records directly, so a scan is saved at once.
  Validate, Put in Pack, Mark as To Do, Check Availability, the backorder choice and the batch Validate press the
  existing buttons, so all posting rules stay in the existing flows.
- What every operation type "Barcode App" option now does:
  - source location / lot scan required;
  - pack after each product or after a group;
  - destination after each product or after a group;
  - require destination / packing for all products;
  - allow extra products;
  - full picking validation;
  - show reserved lots;
  - move entire packages;
  - group batch lines;
  - package type barcodes.
- What can be scanned:
  - operation type barcodes (Odoo's default, warehouse code + IN / OUT / INT, e.g. KUAIN) start a new transfer;
  - a location barcode on the home screen starts an internal transfer from it;
  - GS1 labels give product, lot and quantity in one scan.
- Other behaviour:
  - another lot than the reserved one is taken when it is free there;
  - phone camera or a photo can be used instead of a scanner.
- The source code is kept by the Inventory owner and will be added here once the repo is private (it holds ids).

**Functions for Odoo options that did nothing:**
- transfer Deadline and the late flag (the sales order's delivery date reaches its delivery);
- "Today / In 2 days" date labels;
- adding transfers to a batch;
- lot expiry dates from product settings;
- stock rules' Lead Time, Partner Address and Cancel Next Move;
- warehouses' Buy to Resupply and Resupply From;
- Allow Full Picking Validation;
- Set Package Type;
- a reordering rule's Warehouse sets its Location;
- scrap with Should Replenish.

**Fixes from the check:**
- Partial receipts and deliveries now go through the backorder question.
- Backorders keep shipping policy, priority, notes, owner and links.
- Serial receipts get one line per unit.
- Tracking refusals read as instructions.
- Counts date the location and plan the next count.
- Defaults are set for Priority and Shipping Policy.
- Detailed operations can be typed on the transfer form.

## Still open in Inventory

Updated 22 Dec 2026. Built and tested between 16 and 21 Dec (22 Dec: see the top of this page):
- re-tested: removal strategies, consignment (owner), storage capacity, product packagings, partly available POS deliveries;
- incoming date of stock and the Closest Location / Least Packages removal strategies;
- push rules chosen per move: Push Applicability, package type routes, product and category routes;
- automatic batches and waves (operation type settings); batches follow their transfers (cancelled, done);
- package type numbering (Sequence Prefix);
- delivery methods without a courier API: fixed or rule-based price, Add Shipping on orders, carrier, tracking link,
  shipping cost on validation, carrier passed to next steps;
- dropship: route, operation type, vendor price lists, RFQ from the sales order, dropship transfer, delivered and
  received quantities;
- reception allocation: Allocation / Assign / Assign All, reservation when the receipt is done, Show Allocation;
- label formats (21 Dec): Label Prints (Dymo, 2 x 7 / 4 x 7 with price, 4 x 12 with or without price, ZPL with or
  without price; lot labels one per lot or per unit), Print Labels on transfers, printing on validation in the
  operation type's format, package labels as PDF or ZPL.

Not built:
- carrier integrations (rates, shipments, labels and returns from a courier);
- SMS on a done delivery (messages with links are blocked in Malaysia; the e-mail is built);
- *Product Routes Report* and the picture of a product's routes;
- valuation entries of dropship moves and landed costs (Invoicing).

Small differences from Odoo, kept on purpose:
- Put In Pack does not ask for the destination when goods go to different places; it takes the first line's and says so;
- scrap with *Should Replenish* orders through a reordering rule only;
- the weight of a batch counts the goods, not the packages.

To check on a device: the live camera scan on a phone.

## The 90 removed hidden fields

- Transfer: Product Availability (Service), Product Availability Status (Service), Picked, Delay Alert Date (Service),
  Picking Instructions (Service), Backorders, Transfered Packages.
- Batch Transfers: Estimated Shipping Weight (Service), Estimated Shipping Volume (Service), Active, Batch Compatibility
  Errors, Batch Pending Members, Batch Posted Members, Batch Member Count.
- Scrap: Responsible, Active, Description, Stock Moves.
- Stock: Incoming Date (Service), Cyclic Inventory Frequency (Service), Active, Description.
- Lots & Serial Numbers: On Hand Quantity (Service), Use Expiration Date (Service).
- Packages: Destination Package Name (Service), Shipping Weight, Valid SSCC (Service), Active, Description, Assigned
  Contained Packages, Contained Packages, Bulk Content.
- Warehouses: Sequence, Resupply Routes.
- Locations: Net Weight (Service), Forecast Weight (Service), Is Empty (Service), Child Locations, Incoming Move Lines,
  Outgoing Move Lines.
- Operation Types: Sequence.
- Package Types: Sequence, Length Unit Label (Service), Weight Unit Label (Service), Description.
- Storage Categories: Description.
- Scrap Reasons: Active, Description.
- Return Reasons: Description, Attachment.
- Routes: Description, Product Categories, Products, Supplied Warehouse, Supplying Warehouse.
- Reordering Rules: Horizon Days (App Scope Service), Deadline (Service), Lead Horizon Date (Service), Lead Time Days
  (Service), Days To Order (Service), Description.
- Putaway Rules: Description.
- Stock Moves: Sequence, Manual Description, Propagate Cancellation, Delay Alert Date (Service), Added After
  Confirmation (Service), Forecast Availability (Service), Forecast Expected Date (Service), Packaging Quantity
  (Service), Valuation run, Following Moves, Stock References, Returned Move.
- Stock Move Lines: Scheduled Date (Service), Stock Move Reference (Service), Source Document (Service), Picking
  Description (Service), Active, Consumed Move Lines, Produced Move Lines.
- Stock Rules: Destination Location from Rule, Description.
- Storage Capacity Lines: Description.
- Package History: Origin Container Name Snapshot, Destination Container Name Snapshot, Outermost Destination Container.
- Stock References: Active, Description.
- Scan Requests (sheet since removed): Retry Attempt.
