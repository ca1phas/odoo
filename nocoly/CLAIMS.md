# Claims: who is writing what in EMS right now

**Status: draft, 24 Nov 2026.** The rules are in `PARALLEL-BUILD.md`. In short:

- Add your line and push it **before** the first HAP write of a session; delete it when you finish.
- A claim covers a cluster: the worksheets you change, every worksheet joined to them (Relation, rollup, lookup,
  subform) and every workflow that writes to any of them. If any of those is already claimed, wait or ask.
- Write the worksheet and workflow **names**, not ids, so a claim can be read at a glance.
- A claim past its *Until* time may be taken over only after asking its holder.

## Active claims

| Since | Until | Holder (role, session) | Module | Worksheets | Workflows | Note |
|---|---|---|---|---|---|---|
| | | | | | | |

## Requests to other modules' owners

For a change you need in a module you do not own. The owner answers here, then does it or claims it for you.

| Date | From (role) | To module | What is needed and why | Answer |
|---|---|---|---|---|
| 2026-12-16 | Module Owner, Inventory | Purchase | Inventory changed parts of Purchase on 15–16 Dec, with Li Wei's OK, so that purchase receipts work as in Odoo 19. Please review them and take them over (list in `INVENTORY-2026-12-16.md` › *Purchase*): the receipt is confirmed and reserved like a delivery; it is made on the new Purchase Orders › *Deliver To* (empty = Shah Alam: Receipts); Received subtracts returns; order buttons in every view; the Receipts table columns; Buy reordering rules fill the vendor's draft RFQ (new Purchase Order Lines › *Reordering Rule*). To fix or decide on your side: (1) *Deliver To* placement on the order form and its default; (2) whether *Reordering Rule* on order lines is visible; (3) the open order does not refresh after Confirm Order (the user sees the old status until reopening); (4) the Purchase flows are named *Inventory - …*: rename them *Purchase - …* if you agree | |
| 2026-12-16 | Module Owner, Inventory | App Owner | For your record, all approved by Li Wei: removed worksheets *Inventory Commands*, *Inventory Policies*, *Scan Requests*, page *Barcode Scanner*, workflow *Inventory - Scan Barcode*, Transfer › *External Scanner* and 90 unused hidden Inventory fields (recycle bins; backups kept). Roles *Inventory User* and *Inventory Administrator* changed for the new *Barcode* worksheet (read all; Administrator also maintains it) and for the hidden Stock Move Lines view *Barcode Data* | |
| 2026-12-16 | Module Owner, Inventory | Products | Five fields added on the product's Inventory tab for lot expiry (Use Expiration Date; Expiration / Best Before / Removal / Alert Time in days), with a rule that shows the four day fields only when Use Expiration Date is ticked. Keep them, or move them in your layout | |
| 2026-12-18 | Module Owner, Inventory | Products | Test products deleted after their tests (*TEST 3E Widget* three times, *TEST Till Widget*, *TEST Till Short Goods*, *TEST Delivery Goods*, *TEST Delivered Goods / Service*, *TEST Regression Widget*; 17 Nov to 16 Dec) left 27 stock balances with no product, among them 14 units in Kuantan and 5 in Shah Alam. They showed as nameless stock lines and could not be counted. Inventory moved those 27 balances to the recycle bin on 18 Dec (backup kept; moves and ledger history untouched). Please (1) archive a product that has stock moves instead of deleting it, as Odoo does, and let test scripts archive their products; (2) if a product must be deleted, warn or refuse when it still has stock | |
| 2026-12-18 | Module Owner, Inventory | Products | Packaging barcodes. Odoo 19 keeps one barcode per product packaging (`product.uom`: product, packaging unit, barcode, unique against product barcodes), and the Barcode app adds the whole pack when it is scanned. Products has *Packagings* but nowhere to store their barcodes, so the EMS Barcode screen answers "Unknown barcode" for a pack. Please add a barcode per product packaging (for example a small table *Product Packaging Barcodes*: Product, Packaging, Barcode); Inventory will then read it on the scan screen. Receipts and deliveries in a packaging unit already convert correctly (1 *Pack of 6* = 6 Units, tested 18 Dec) | |
| 2026-12-18 | Module Owner, Inventory | Invoicing | Valuation of consigned stock. Since 18 Dec, Validate writes a transfer's *Assign Owner* onto its moves (*Owner*) and detailed lines, as Odoo does, and such moves are no longer valued (tested). But one move can hold own and consigned units together: a delivery that reserves both gets one line per owner. *Invoicing Sub - Value a stock move* reads only the move's Owner, so it valued all 4 units of a delivery of 2 own + 2 consigned. Odoo values per line and leaves out lines owned by another partner (`stock.move.line._should_exclude_for_valuation`). Please leave out the quantity of lines whose Owner is another partner | |

## Recently released

Keep the last ten released claims, newest first, so a builder can see what moved since their last session.

| Released | Holder | Module | What changed | Commit |
|---|---|---|---|---|
| 2026-12-18 | Li Wei | Inventory | Six areas re-tested (removal strategies, consignment, storage capacity, packagings, POS-style deliveries, dropship). Fixed: Validate applies a transfer's *Assign Owner* to its moves and lines before posting (new sub-process *Inventory Sub - the transfer owner goes onto its lines and moves*); putaway takes the fixed-shelf shortcut only when the shelf has no storage category (new hidden lookup Putaway Rules › *Store To Storage Category*), and goods that fit no putaway location stay at the receipt destination instead of stopping the receipt; the planner finds the warehouse root even when the warehouse's View Location is hidden by its field filter (Kuantan); Unreserve removes the detailed lines that are not picked, as Odoo does, so Check Availability plans again by the current removal strategy; a transfer cancelled while its reservation is still running keeps nothing reserved (the allocation and the status write check the transfer first, Cancel releases every line at the end, and the new flow *Inventory - tidy up a cancelled transfer* finishes it a minute later) | this commit |
| 2026-12-18 | Li Wei | Inventory | Every Inventory button tested. Fixed: a batch created with *Select Transfers* now takes them in; lots generated from First Lot + Quantity per Lot; done scraps read-only; Warehouse › Locations, Location › Products and Scrap › Stock Operation popups; Validate explains when nothing can be posted; scan screen fixes; report charts and texts; *Automate* and the daily replenishment run now order through the *Order* flow, so Buy rules get an RFQ; Stock Ledger read-only for *Inventory Administrator*; new Stock view *On Hand* | this commit |
| 2026-12-16 | Li Wei | Inventory | Barcode scan screen (worksheet *Barcode*); old scanner removed; operation type barcodes; two roles; see `INVENTORY-2026-12-16.md` | this commit |
| 2026-12-16 | Li Wei | Inventory | Field-by-field check: clean-up, faults fixed, Buy replenishment with Purchase, functions for unused Odoo options; see `INVENTORY-2026-12-16.md` | this commit |
| 2026-12-15 | Li Wei | Inventory (+ Purchase links) | Purchase receipts like Odoo's, detailed operations typed on the transfer form, backorder and reservation fixes | this commit |
