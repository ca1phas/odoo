# Roles and permissions (RBAC)

The POC app has 3 platform roles, 11 internal roles and 3 portal roles. Everything below was read back from the app on 29 Nov 2026, after the roles were set up that day. No client staff are assigned yet; assign people once the client names them.

## Internal roles

| Role | Short name | Who it is for | Change on 29 Nov 2026 |
|---|---|---|---|
| Warehouse Manager | WH Mgr | Runs the warehouses: all receipts, deliveries, internal transfers, scrap, lots, packages and stock counts; maintains warehouse setup (warehouses, locations, operation types, routes, putaway and reordering rules) and the product master. Reads sales and e-commerce orders. Cannot delete stock movements or stock balances. | New |
| Warehouse Operator | WH Op | Works on the warehouse floor: processes receipts, deliveries and internal transfers, scans barcodes, assigns lots and packages, and records scrap. Reads warehouse setup, products and stock. Cannot change configuration, delete records, export or import. | New |
| Sales Manager | Sales Mgr | Leads the sales team: all quotations and sales orders, online-store orders and store listings, customers, pricelists and price rules. Reads deliveries, stock and exchange rates. No finance configuration and no deletion of orders. | Rebuilt: + online-store orders, store listings, deliveries and stock (read), exchange rates (read); 2 more dashboards |
| Salesperson | Sales | Sells: creates and manages own quotations and sales orders (where they are the Salesperson), creates customers and reads products, prices, stock, deliveries, online-store orders and exchange rates. No finance, configuration or deletion. | Rebuilt and renamed (was "Salesperson - Personal Pipeline"): + online-store orders, listings, deliveries, stock and exchange rates, read-only |
| Accounting Administrator | Acct Admin | Runs finance: full access to invoices, payments, chart of accounts, taxes, journals, fiscal positions, payment terms, currencies and exchange rates, plus sales orders, contacts and products. The only finance role that may delete, export or import. | Rebuilt: + currencies and rates (full), Management Dashboard |
| Accountant | Acct | Day-to-day accounting: creates and edits invoices, payments, journals, payment method lines, MyInvois documents and exchange rates; edits sales orders and customers; reads the rest of finance setup. Cannot delete, export or import. | Rebuilt: + currencies (read), rates (add and edit) |
| Invoicing | Invoicing | Billing: creates and edits invoices, payments and MyInvois documents; edits sales orders and customers; reads finance setup. Some finance fields are hidden. Cannot delete, export or import. | Rebuilt: + currencies and rates (read); its 15 hidden fields kept |
| Accounting Read-only | Acct RO | Audit view: reads all finance, sales, contact and product records, with a few fields hidden. Cannot add, change or delete anything. | Rebuilt: + currencies and rates (read); its 3 hidden fields kept |
| Management (Read-only) | Mgmt RO | For management: sees every dashboard and reads sales, e-commerce, inventory, contacts, products, invoices, payments and exchange rates. Can export lists. Cannot add, edit, delete or press any action button. | New; replaces the old "Member" role, which could add, import and export everywhere |
| POS Manager | POS Mgr | Runs the shop: everything a cashier does, plus POS configuration (configs, payment methods, categories, combos, coins & bills, notes, presets, printers) and correcting or deleting POS records. Read-only on Products, Lots, Contacts, Taxes, Transfers and Journals. | Rebuilt: import removed; otherwise unchanged |
| POS Cashier | POS Cash | Runs the till: opens, confirms and closes sessions, rings up orders, takes payments, enters serials and refunds. Can't change POS configuration and can't delete records. | Rebuilt: import removed; otherwise unchanged |

One person can hold several roles; their rights add up.

The IoT sheets (IoT Devices, IoT Readings), built last on 29 Nov 2026, were added the same day to Warehouse Manager (maintains devices, reads readings), Warehouse Operator (reads both) and Management (Read-only) (reads and exports both). Readings come from the IoT platform, so no role adds or edits them.

The Return Requests sheet, added on 30 Nov 2026, was given the same day to Warehouse Manager (reads and answers every request, may add one for a customer; no delete, no import) and Management (Read-only) (reads and exports all). Customers add their own through the Customer portal role (below). *Verified 30 Nov:* read back from both roles; in the role preview, Management (Read-only) sees the sheet with no Add button.

Later on 30 Nov 2026, Sales Manager (reads and exports all), Salesperson (reads all) and Warehouse Operator (reads all) were given Return Requests as well. None of them may add, edit, delete, import or batch.
- **How:** `hap app role set-permissions` with only that sheet's rule.
- *Verified 30 Nov:*
  - each role was read back whole before and after, and only the Return Requests entry changed;
  - in the role preview, all three see the sheet with no "+ Record" button;
  - Warehouse Operator (on sales order S00208) and Sales Manager (on the Ready delivery WH/OUT/00317) still see no action buttons.
- **Read-back quirk:** the CLI reads the Return Requests entry of all four read-only roles as edit and delete "own records" with add on. The role preview shows no add button, and internal users own no requests.

## Dashboards and pages per role

| Role | Members | Dashboards and pages |
|---|---|---|
| Warehouse Manager | 0 | Configuration Dashboard, Inventory Operations Dashboard, Inventory Reporting Dashboard, Management Dashboard, Barcode Scanner |
| Warehouse Operator | 0 | Inventory Operations Dashboard, Barcode Scanner |
| Sales Manager | 0 | Sales Operations Dashboard, Sales Performance Dashboard, Management Dashboard |
| Salesperson | 0 | — |
| Accounting Administrator | 0 | Management Dashboard, MyInvois Setup |
| Accountant | 0 | — |
| Invoicing | 0 | — |
| Accounting Read-only | 0 | — |
| Management (Read-only) | 0 | Sales Operations Dashboard, Sales Performance Dashboard, Inventory Operations Dashboard, Inventory Reporting Dashboard, Management Dashboard |
| POS Manager | 1 | — |
| POS Cashier | 1 | — |

## Permission matrix

Each cell reads `read / edit / delete`, then:
- `+` when the role may add records;
- `x` export, `i` import, `b` batch operations;
- `hN` when N fields of that sheet are hidden from the role.

Scope codes: `A` all records, `O` the user's own records (HAP's own-records scope), `-` none. An empty cell means the sheet is hidden from the role.

| Section | Sheet | WH Mgr | WH Op | Sales Mgr | Sales | Acct Admin | Acct | Invoicing | Acct RO | Mgmt RO | POS Mgr | POS Cash |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dashboards | POS System |  |  |  |  |  |  |  |  | A/-/- x | A/A/A+ x | A/O/-+ x |
| Sales | Orders | A/-/- | A/-/- | A/A/-+ | O/O/-+ | A/A/A+ xb | A/A/-+ b | A/A/-+ b | A/-/- | A/-/- x |  |  |
|  | Order Lines | A/-/- |  | A/A/-+ | O/O/-+ | A/A/A+ xb | A/A/-+ b | A/A/-+ b | A/-/- | A/-/- x |  |  |
|  | Online Orders | A/-/- |  | A/A/-+ x | A/-/- |  |  |  |  | A/-/- x |  |  |
|  | Online Order Lines | A/-/- |  | A/A/-+ x | A/-/- |  |  |  |  | A/-/- x |  |  |
|  | Store Listings | A/-/- |  | A/A/-+ x | A/-/- |  |  |  |  | A/-/- x |  |  |
|  | Return Requests | A/A/-+ xb | A/-/- | A/-/- x | A/-/- |  |  |  |  | A/-/- x |  |  |
| Operations | Transfer | A/A/-+ xb | A/A/-+ | A/-/- x | A/-/- |  |  |  |  | A/-/- x | A/-/- | A/-/-+ xb |
|  | Batch Transfers | A/A/A+ xb | A/A/-+ |  |  |  |  |  |  | A/-/- x |  |  |
|  | Scrap | A/A/-+ x | A/O/-+ |  |  |  |  |  |  | A/-/- x |  |  |
| Stock & Tracking | Lots & Serial Numbers | A/A/-+ x | A/A/-+ |  |  |  |  |  |  | A/-/- x | A/-/- | A/-/- |
|  | Packages | A/A/-+ x | A/A/-+ |  |  |  |  |  |  | A/-/- x |  |  |
| IoT | IoT Devices | A/A/-+ x | A/-/- |  |  |  |  |  |  | A/-/- x |  |  |
|  | IoT Readings | A/-/- x | A/-/- |  |  |  |  |  |  | A/-/- x |  |  |
| Warehouse Setup | Warehouses | A/A/A+ xib | A/-/- |  |  |  |  |  |  | A/-/- x |  |  |
|  | Locations | A/A/A+ xib | A/-/- |  |  |  |  |  |  | A/-/- x |  |  |
|  | Operation Types | A/A/A+ xib | A/-/- |  |  |  |  |  |  |  |  |  |
|  | Package Types | A/A/A+ xib | A/-/- |  |  |  |  |  |  |  |  |  |
|  | Storage Categories | A/A/A+ xib | A/-/- |  |  |  |  |  |  |  |  |  |
|  | Scrap Reasons | A/A/A+ xib | A/-/- |  |  |  |  |  |  |  |  |  |
| Routes & Rules | Routes | A/A/A+ xib | A/-/- |  |  |  |  |  |  |  |  |  |
|  | Reordering Rules | A/A/A+ xib | A/-/- |  |  |  |  |  |  | A/-/- x |  |  |
|  | Putaway Rules | A/A/A+ xib | A/-/- |  |  |  |  |  |  |  |  |  |
| System Tables | Stock Moves | A/A/-+ x | A/A/-+ |  |  |  |  |  |  | A/-/- x | A/-/-+ xb | A/-/-+ xb |
|  | Stock Move Lines | A/A/-+ x | A/A/-+ |  |  |  |  |  |  |  | A/-/-+ xb | A/-/-+ xb |
|  | Stock Balances | A/-/- x | A/-/- | A/-/- x | A/-/- |  |  |  |  | A/-/- x | A/-/-+ xb | A/-/-+ xb |
|  | Stock Rules | A/A/-+ |  |  |  |  |  |  |  |  |  |  |
|  | Storage Capacity Lines | A/A/A+ xib |  |  |  |  |  |  |  |  |  |  |
|  | Package History | A/-/- | A/-/- |  |  |  |  |  |  |  |  |  |
|  | Stock References | A/-/- | A/-/- |  |  |  |  |  |  |  |  |  |
|  | Scan Requests | A/A/-+ | A/O/-+ |  |  |  |  |  |  |  |  |  |
|  | Inventory Commands | A/-/- |  |  |  |  |  |  |  |  |  |  |
|  | Inventory Policies | A/-/- |  |  |  |  |  |  |  |  |  |  |
| Contacts | Contacts | A/-/- | A/-/- | A/A/-+ | A/O/-+ | A/A/A+ x | A/A/-+ | A/A/-+ h3 | A/-/- h3 | A/-/- x | A/-/- | A/-/- |
|  | Companies | A/-/- |  |  |  | A/-/- x | A/-/- | A/-/- | A/-/- | A/-/- x |  |  |
|  | Contact Tags |  |  | A/A/-+ | A/-/- | A/A/A+ x | A/A/-+ | A/A/-+ | A/-/- |  |  |  |
|  | Countries |  |  | A/-/- | A/-/- | A/-/- x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | States |  |  | A/-/- | A/-/- | A/A/A+ x | A/A/-+ | A/A/-+ | A/-/- |  |  |  |
|  | Country Groups |  |  |  |  | A/A/A+ x | A/A/-+ | A/A/-+ | A/-/- |  |  |  |
|  | MSIC Codes |  |  |  |  | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
| Products | Products | A/A/-+ x | A/-/- | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- h3 | A/-/- | A/-/- x | A/-/- | A/-/- |
|  | Product Variants | A/A/-+ x | A/-/- | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- | A/-/- x | A/-/- | A/-/- |
|  | Pricelists |  |  | A/A/-+ | A/-/- | A/-/- x | A/-/- | A/-/- | A/-/- | A/-/- x | A/-/-+ xb | A/-/-+ xb |
|  | Price Rules |  |  | A/A/-+ | A/-/- | A/-/- x | A/-/- | A/-/- | A/-/- |  | A/-/-+ xb | A/-/-+ xb |
|  | Units & Packagings | A/A/-+ | A/-/- | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Product Categories | A/A/-+ | A/-/- | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- h3 | A/-/- | A/-/- x | A/-/-+ xb | A/-/-+ xb |
| Invoicing | Chart of Accounts |  |  |  |  | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Taxes |  |  | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- |  | A/-/- | A/-/- |
|  | Journals |  |  |  |  | A/A/A+ x | A/A/-+ | A/-/- h5 | A/-/- |  | A/-/- |  |
|  | Fiscal Positions |  |  | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Fiscal Position Accounts |  |  |  |  | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Payment Methods |  |  | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Payment Method Lines |  |  | A/-/- | A/-/- | A/A/A+ x | A/A/-+ | A/-/- | A/-/- |  |  |  |
|  | Payment Terms |  |  | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Invoices |  |  |  |  | A/A/A+ xb | A/A/-+ b | A/A/-+ b | A/-/- | A/-/- x |  |  |
|  | Invoice Lines |  |  |  |  | A/A/A+ x | A/A/-+ | A/A/-+ h1 | A/-/- | A/-/- x |  |  |
|  | MyInvois Documents |  |  |  |  | A/A/- xb | A/A/- b | A/A/- b | A/-/- |  |  |  |
|  | Payments |  |  |  |  | A/A/A+ x | A/A/-+ | A/A/-+ | A/-/- | A/-/- x |  |  |
|  | Payment Term Lines |  |  | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Incoterms |  |  | A/-/- | A/-/- | A/A/A+ x | A/-/- | A/-/- | A/-/- |  |  |  |
|  | Currencies |  |  | A/-/- | A/-/- | A/A/A+ xib | A/-/- | A/-/- | A/-/- | A/-/- x |  |  |
|  | Currency Rates |  |  | A/-/- | A/-/- | A/A/A+ xib | A/A/-+ | A/-/- | A/-/- | A/-/- x |  |  |
| POS Configuration | POS Configs |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
|  | POS Payment Methods |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
|  | POS Categories |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
|  | Product Combos |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
|  | Coins & Bills |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
|  | POS Notes |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
|  | POS Presets |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
|  | POS Printers |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |
| POS Operations | Sessions |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/A/- x |
|  | POS Orders |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/O/-+ x |
|  | POS Payments |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/O/-+ x |
| POS System Tables | POS Order Lines |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/O/-+ x |
|  | Pack Operation Lots |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/O/-+ x |
|  | Combo Items |  |  |  |  |  |  |  |  |  | A/A/A+ x | A/-/- |

## Rules behind the matrix

- **No action buttons on read-only sheets.** On every sheet a role can only read (no edit, no add), all its action buttons (Validate, Confirm, Cancel …) are switched off in the role: 106 role-and-sheet pairs across the 11 internal roles, set on 29 Nov 2026. *Verified 29 Nov:* read back from each role, and in the role preview Management (Read-only) opened a Ready delivery and saw no buttons, only print.
  - **Correction:** this file said earlier that HAP hides buttons by itself when a role cannot edit. It does not: before the fix, Management (Read-only) saw Validate, Cancel Transfer and the other buttons on a Ready delivery.
  - **For builders:** `hap app role create-fine` and `set-permissions` silently drop button settings, and `hap app role permissions` always reads them as empty. Set them in the role editor (Action tab of each sheet). Check them there, or in the role preview.
- **Stock history is never deleted.** No role may delete Stock Moves or Stock Move Lines, and Stock Balances is read-only for everyone. Stock changes only through receipts, deliveries, transfers, scrap and counts.
- **Configuration stays with managers.**
  - Warehouse setup and rules: Warehouse Manager.
  - Finance setup: Accounting Administrator.
  - POS setup: POS Manager.
  - Pricelists and price rules: Sales Manager.
  - Everyone else reads these sheets.
- **Deletion is rare.** Only the Accounting Administrator, the POS Manager and the Warehouse Manager may delete, and only on the sheets where the matrix shows `A` in the third place.
- **Export and import are limited.**
  - Export: managers, the POS roles and the read-only roles.
  - Import: only the Warehouse Manager (warehouse setup and rules) and the Accounting Administrator (currencies and rates).
- **POS roles keep add rights** on Transfer and the stock tables, which the POS till may use under the cashier's account. Their import rights were removed on 29 Nov 2026; nothing else in POS was changed or tested.
- **New sheets start hidden.** A sheet added to the app later is hidden from every custom role until it is added to that role.

## Portal roles (external users)

| Portal role | Sees | Can change | Record range |
|---|---|---|---|
| Supplier | Transfer → Receipts view, and the lines of those receipts (Stock Moves, in the receipt's Operations tab) | On a receipt, only Supplier Delivery Note (upload) and Supplier Confirmation (text). On a receipt line, only Supplier Confirmed Qty. No buttons, import, export or batch | Receipts and receipt lines that name the user in Portal Users. The receipt's field is filled from the supplier's Contacts record, and its lines copy it from the receipt (two `Portal - share … transfer line…` flows). |
| Customer | Orders → Quotations & Orders, and Transfer → Deliveries; prints the Delivery Slip. Return Requests (the main view only, not To Review) | Adds return requests: Delivery, Reason, Details and Photos are filled in on the new request, and the Delivery list offers only the user's own deliveries that are Done; Status, Response, Sales Order, Customer and Return are read-only; Portal Users and Test Record are hidden. Cannot edit or delete a request after sending it. No buttons, import, export, batch or log; comments and attachment download stay on | Orders and deliveries that name the user in Portal Users. The field is filled from the customer's Contacts record. Return requests the user created or that name them in Portal Users (copied from the delivery by `Returns - fill a new request from its delivery`). |
| Inventory Scanner (default) | Transfer receipts and the Barcode Scanner page | Adds and reads its own scan requests | Receipts that name the user in External Scanner |

- The portal is invitation-only; people cannot sign up on their own.
- Login is by email with a password or a verification code.
- Two portal roles that granted nothing (Member and Read-only) were deleted on 29 Nov 2026.
- Tested on 29 Nov 2026 with one supplier and one customer test user, each in their own browser: each saw only their own company's records.
- The Return Requests part of the Customer role (30 Nov 2026) was saved in the portal role editor and read back there. It was tried on 30 Nov 2026 with a second customer test user (`STATUS.md`, **Portal rehearsal of the return request, 30 Nov**).
- **Lists in forms do not follow the record range.** A relation field's list of existing records follows the field's own setting (Operation Settings → Select existing records), not the role's record range. With **All**, which the HAP CLI also writes for a new relation field, a portal user is offered every record of the linked sheet. The two relation fields that portal users fill in are set to **Viewable**: Delivery on Return Requests (since 30 Nov 2026, with the Deliveries view and a Done filter) and Transfer on Scan Requests. *Verified 30 Nov:* after the change, the second customer test user was offered only their own delivered delivery.

## Platform roles

| Role | Meaning |
|---|---|
| Administrator | Full control of the app: design, data, roles and settings. Currently the Nocoly team. |
| Operator | Platform role for running the app; see HAP's role help for its exact rights. Nobody is assigned. |
| Developer | Platform role for building the app; see HAP's role help for its exact rights. Nobody is assigned. |

## How to give someone access

1. In the app, open Users → Roles and pick the role.
2. Add the person, their department or their job title.
3. For an outside supplier or customer, invite them in External Portal with the Supplier or Customer role. Then add them to Portal Users on their company's Contacts record.
