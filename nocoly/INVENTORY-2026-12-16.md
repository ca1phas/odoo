# Inventory: state and changes, 15–16 Dec 2026

**Module Owner, Inventory.** Written for the builders of the other modules: what changed in Inventory since
`STATE-2026-11-24.md`, what was removed, and what touches your module. Names only, no ids (`PARALLEL-BUILD.md`);
the Inventory owner keeps the full change list with ids and the test records.

## Summary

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
- Validate on a Shah Alam receipt for a product with no putaway rule can take about a minute (the putaway step).
  This is Inventory's to fix (a fast path for "no rule for this product"); listed so that it is not mistaken for a
  Purchase fault.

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

Updated 18 Dec 2026 (night). Built and tested since 16 Dec:
- re-tested: removal strategies, consignment (owner), storage capacity, product packagings, partly available POS deliveries;
- incoming date of stock and the Closest Location / Least Packages removal strategies;
- push rules chosen per move: Push Applicability, package type routes, product and category routes;
- automatic batches and waves (operation type settings); batches follow their transfers (cancelled, done);
- package type numbering (Sequence Prefix);
- delivery methods without a courier API: fixed or rule-based price, Add Shipping on orders, carrier, tracking link,
  shipping cost on validation, carrier passed to next steps;
- dropship: route, operation type, vendor price lists, RFQ from the sales order, dropship transfer, delivered and
  received quantities;
- reception allocation: Allocation / Assign / Assign All, reservation when the receipt is done, Show Allocation.

Not built:
- label formats (Dymo, ZPL, 2 x 7 / 4 x 7 / 4 x 12 sheets, one label per unit): Word templates print one label per
  table row; sheet layouts need HAP's own label templates, set up in the browser;
- carrier integrations (rates, shipments, labels and returns from a courier);
- valuation entries of dropship moves (Invoicing).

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
