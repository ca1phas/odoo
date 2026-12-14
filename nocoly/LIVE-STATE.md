# Live state of the app — 14 Dec 2026

Read from the live app on **14 Dec 2026** with read-only MCP calls (`get_app_info`, `get_app_worksheets_list`,
`get_workflow_list`, `get_worksheet_structure`, `get_record_list`, `get_role_list`). Nothing was written.
**This file, not the hand-offs in `worksheets/`, says what exists.** The hand-offs record how each piece was
specified and tested in Sep 2026; most of the app was built after them, in the browser, by other administrators.

Re-check live before acting on any figure here: the app moves under you.

## The app

| | |
|---|---|
| Name | **EMS** — renamed again after 23 Sep 2026 (earlier: ERP Master, then CRM odoo) |
| App id | `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21` — unchanged |
| App remark | "Odoo 19 apps rebuilt on Nocoly HAP. Master app: client apps are copies with unneeded sections removed." |
| Size | **91 worksheets · 418 workflows (391 published, 27 closed) · 11 custom pages · 14 roles** |
| Last workflow change | 10 Dec 2026. 349 of the 418 workflows changed after 1 Oct 2026 |
| Workflow owners | Casimir Chiong Ming Yuan 242 · Teh Li Wei 161 · Boon Hong Chai (Travis) 15 |

**The build scripts refuse this app.** `build/hap.py:14` `APP_NAMES = ('CRM odoo', 'ERP Master')` does not include
**EMS**, so every guarded step exits. That is a safe failure: the scripts' assumptions date from Sep 2026 and much of
what they touch has since been changed by hand. Update `APP_NAMES` only after re-reading what a script will save.

## What is built, by menu section

Records = `get_record_list` total. Fields = business controls, without sections, dividers and system fields; counted
by hand from `get_worksheet_structure`, so the largest worksheets may be off by one or two. Workflows = those whose
trigger worksheet is this one; sub-processes and schedules with no worksheet are counted on the last line.

| Section | Worksheets | Workflows | Closed | Records |
|---|---:|---:|---:|---:|
| Dashboards | 1 | 0 | 0 | 1 |
| Sales | 2 | 50 | 3 | 183 |
| CRM | 8 | 8 | 0 | 24 |
| Inventory | 26 | 128 | 19 | 1,995 |
| Contacts | 7 | 17 | 0 | 3,600 |
| Products | 6 | 19 | 0 | 96 |
| Invoicing | 19 | 102 | 0 | 766 |
| Activities | 6 | 13 | 4 | 58 |
| Point of Sale (POS) | 16 | 41 | 0 | 78 |
| (no worksheet: sub-processes, schedules) | — | 40 | 1 | — |

### What each section amounts to

| Section | State on 14 Dec 2026 |
|---|---|
| **Sales** | Built and in use: 47 orders, 136 lines. Invoice Status and Delivery Status are computed by eight published workflows (Orders, Order Lines, Invoices, Invoice Lines). Closed: *Deliver* (Orders), *Tax-included price from the product* and *Inventory Sub - Sales line to Stock Move* (Order Lines) |
| **Invoicing** | Built and in use, and well past the Sep plan: Journal Items, Reconciliations, Accounting Reports and Report Lines, Valuation Adjustments, Fiscal Positions, Payment Methods, and **MyInvois** e-invoicing for LHDN (MyInvois Documents, the *MyInvois Setup* page, MSIC Codes and Companies under Contacts). Nightly jobs: *Amount to pay, as of today* and *Close the stock valuation each night* |
| **Inventory** | Built with working stock data: 263 transfers, 340 moves, 358 move lines, 215 balances, 312 ledger rows. Daily jobs: reservation run, replenishment run, stock report sync, lot expiry alerts, package contents refresh. 19 of its workflows are closed — mostly the sub-steps of Transfers, Warehouses, Locations and Storage Categories. Pages: *Barcode Scanner*, *Inventory at Date*, *Forecast* |
| **Point of Sale** | Built and lightly exercised: 1 config, 4 sessions, 15 orders, 15 payments, plus the *POS System* terminal worksheet. Categories, Combos, Notes, Printers, Cash Moves and Counted by Method have no records. Nightly job: *Post the sessions each night* |
| **Contacts · Products** | Built. Countries 251 and States 2,130 are seeded. Pricelists has 1 list and **no price rules** |
| **CRM · Activities** | **Structure only.** Leads has **0 records** (one read path only — cross-check before relying on it). No CRM workflow has changed since 29 Sep 2026; the 4 closed workflows are the activity-plan launch steps |

### Custom pages

| Group | Pages |
|---|---|
| Dashboards | CRM Pipeline · Sales Operations · **Sales Performance** · Configuration · Sales Manager · Inventory Operations · Inventory Reporting |
| Inventory | Barcode Scanner · Inventory at Date · Forecast |
| Invoicing | MyInvois Setup |

**Sales Performance Dashboard is the "Sales Dashboard" of `worksheets/23-sales-dashboard.md`** — same page id
`6ab353b77e7f0f2333bec7d2` as `ids.json`, renamed and moved out of the Sales menu into Dashboards.

### Roles

Four system roles (管理员, 运营者, 开发者, Member) and ten business roles: Accounting Administrator · Accountant ·
Invoicing · Accounting Read-only · Salesperson - Personal Pipeline · Sales Manager · POS Cashier · POS Manager ·
Inventory User · Inventory Administrator. **Only the two POS roles have a member.** The other eight are empty.

### Loose ends seen in passing

- Test records remain: the keyword search "TEST" matches up to 8 Orders, 4 Products and 21 Transfers (any field,
  so an upper bound).
- Products carries a relation named **ZZ obsolete – Subform (Legacy Operations)** — retired, not deleted.
- Scrap's description says its Product and Scrap Reason relations are pending; both exist.
- Stock References and Inventory Policies have no records; Price Rules, Fiscal Position Accounts and Recurring
  Plans have none either.

## Orders in detail

Read on 14 Dec 2026 (worksheet `6ab09897e43d174ab3752d7b`, alias `quotation`). **47 orders, 136 order lines.**
Odoo's quotations and sales orders are one table here, as in Odoo, split by **Status**. Views: *Quotations & Orders*
and *Templates*. `*` marks a required field.

### Fields, by what they are for

| Group | Fields |
|---|---|
| Header | Number (auto-number, title) · Customer · Invoice Address · Delivery Address · *Quotation/Order Date · Expiration · Payment Terms · *Status — Quotation, Quotation Sent, Sales Order, Cancelled · *Salesperson · *Tax Mode — Tax Excluded, Tax Included · Tags (→ CRM Tags) · Sales Teams |
| Pricing and tax | Pricelist (changing it re-prices the lines) · Fiscal Position (swaps the lines' taxes) · Discount Type — Global Discount (%), Fixed Amount (Whole) · Discount Value |
| Lines and totals | Order Lines (subtable) · Untaxed Amount · Tax · Total (roll-ups of the lines) |
| Invoicing | Journal · Payment Method · Invoice Status — Upselling Opportunity, To Invoice, Fully Invoiced, Nothing to Invoice · Invoices · Invoice Count · Invoicing Closed |
| Delivery | Warehouse (a new quotation starts on Shah Alam) · Delivery Date · Delivery Status — Nothing to Deliver, Not Delivered, Partially Delivered, Fully Delivered · Incoterm · Incoterm Location · Delivery Check |
| Confirmation and signing | Online Signature · Online Payment · Prepayment Percentage · Prepayment Amount · Signing Link · Signature · Signed By · Signed On · Expired · Locked |
| Templates | Create — Create Quotation, Create Template · Is Template · Template Name · Create from Template · Quotation Template (→ Orders) |
| Other | Customer Reference · Source Document · Terms and conditions |
| Printing helpers | Printed tax lines · Printed tax amounts · Printed terms heading · Printed payment terms · Printed expiration label · Printed expiration |
| Hidden helpers | Line counts for invoicing and delivery (Lines to invoice, Lines invoiced, Goods lines, Units left to deliver and others) · template and pricelist lookups · Prices include tax |

### Buttons — 9

Send Quotation · Confirm · Cancel · Set to Quotation · Mark as Sent · Apply Discount · Share for Signature ·
Create Invoice · **Deliver — switched off** since Inventory took over deliveries (closed, last changed 16 Nov 2026).

### Automations on Orders — 19

| What they do | Workflows |
|---|---|
| Status fields | Invoice Status follows the order's own Status · Delivery Status follows the order's own Status |
| Signing | Signed: confirm the order |
| Templates | A record created as a template is ticked Is Template |
| Prepayment | Prepayment Amount follows the Prepayment · Prepayment follows a typed Prepayment Amount |
| Pricing and tax | Printed tax lines follow the order's tax mode · Re-price the lines when the pricelist changes · A pricelist for an order without one · Fiscal position from the customer · Swap the lines' taxes when the fiscal position changes |
| Invoicing | Invoice one order (sub-process of Create Invoice) |
| Stock and delivery | Sales Order creates Delivery · Stock availability: one quotation (sub-process) · Stock availability: a quotation's delivery date or status changed · A cancelled sales order cancels its open deliveries · A new delivery address reaches its open deliveries · The deliveries of a confirmed sales order follow its lines |
| Data entry | An order made without the form gets what the form fills |

### Automations on Order Lines — 22, 2 switched off

| What they do | Workflows |
|---|---|
| Order status | Invoice Status follows its lines · Invoice Status when a line is deleted · Delivery Status follows its lines · Delivery Status when a line is deleted |
| Totals and printing | Printed tax lines follow the order lines · … when an order line is deleted · Prepayment Amount follows the order lines · … when an order line is deleted |
| Pricing | Price from the pricelist · **Tax-included price from the product — switched off** |
| Discounts and delivery | Discount lines count as delivered · Apply Discount: one product line · Apply Discount: one tax group · Deliver: one product line |
| Invoicing | Create Invoice: one order line |
| Stock and delivery | Stock availability: a quotation line changed · Stock availability: one line · A changed line on a confirmed sales order asks for a delivery check · One line of a confirmed sales order reaches its delivery · Sales line to Stock Move (**one of its two copies is switched off**) |
| Data entry | An order line made without the form gets what the form fills |

Most were built by Casimir Chiong Ming Yuan between 21 Sep and 3 Dec 2026; the two *Inventory Sub - Sales line to Stock
Move* copies and *Sales Order creates Delivery* are Teh Li Wei's (16 Nov 2026). This read lists fields, buttons and
workflows; it does not show form placement, field permissions or the rules on the form.

## Invoices in detail

Read on 14 Dec 2026 (worksheet `6aa90facf363582dd37a62f7`, alias `account_move`). **67 documents, 93 invoice lines.**
As in Odoo, invoices, bills, credit notes and journal entries are one table, split by **Type**. Views: *Invoices*,
*Bills*, *Journal Entries* and *Posted, items differ*. `*` marks a required field.

| By type | Count | By status | Count | By payment (customer and vendor documents) | Count |
|---|---:|---|---:|---|---:|
| Customer Invoice | 29 | Posted | 54 | Paid | 22 |
| Journal Entry | 29 | Draft | 8 | Partially Paid | 1 |
| Vendor Bill | 5 | Cancelled | 5 | Not Paid | 15 |
| Customer Credit Note | 4 | | | | |

### Fields, by what they are for

| Group | Fields |
|---|---|
| Header | *Type — Journal Entry, Customer Invoice, Customer Credit Note, Vendor Bill, Vendor Credit Note, Sales Receipt, Purchase Receipt · Status (read-only) — Draft, Posted, Cancelled · Number (read-only) · Customer / Vendor · Invoice Date · *Accounting Date · Delivery Address · Due Date · Payment Terms · Tax mode — Tax Excluded, Tax Included · *Journal |
| Lines and totals | Lines (the Invoice Lines subtable) · Untaxed Amount · Tax · Total · Amount Due (formula) · Terms and Conditions |
| Payment | Payment Status (read-only) — Not Paid, Partially Paid, Paid, Reversed · Amount Paid (roll-up) · Last Payment Date · Payment Link · Payments and Payment (→ Payments) · Reconciliations · Outstanding Credits and Outstanding Debits (→ Journal Items), each with a notice |
| Accounting | Items (the Journal Items subtable) · Journal Type · Lock Date Notice · Fiscal Position |
| Credit notes | Reversal of · Credit Notes (both → Invoices) |
| Other Info | Customer Reference · Salesperson · Recipient Bank · Payment Reference · Delivery Date · Source Document · Incoterm · Incoterm Location · Preferred Payment Method · Sales Orders (→ Orders) · Auto-post — No, At Date, Monthly, Quarterly, Yearly (now hidden) · Auto-post until (hidden) |
| Point of Sale | POS Orders · POS Session |
| MyInvois | MyInvois State — Validation In Progress, Valid, Rejected, Invalid, Cancelled · Tax Exemption Reason · Customs Form Reference Number · MyInvois Messages · MyInvois Documents |
| Hidden helpers | About 60, at the foot of the form: the Register Payment inputs (amount, method, date, memo, early-discount and difference handling), printing fields, the fiscal-position swap, journal-item checks, payment-link ids, MyInvois ids and consolidation, POS and inventory-closing markers |

### Buttons — 13

Confirm · Cancel · Reset to Draft · Register Payment · Send · Generate a Payment Link · Update Taxes and Accounts ·
Credit Note · Send To MyInvois · Request Cancel · Update MyInvois Status · Switch into invoice/credit note · Add.
All published.

### Automations on Invoices — 23

| What they do | Workflows |
|---|---|
| Terms and dates | Due Date follows the Payment Terms · Payment Terms follow the Customer / Vendor · Due Date of a new invoice with no Customer / Vendor · Payment Terms follow a change of Customer / Vendor · The Accounting Date follows the Invoice Date |
| Tax and fiscal position | Printed tax lines follow the invoice's tax mode · Roll the lines up when the tax mode changes · Fiscal position from the customer · Swap the taxes of lines saved before the fiscal position |
| Payment | The payment method follows the customer · Switch off the payment link once paid |
| Accounting | Journal items follow their document · Sub-processes: Book one document · Match a document · Cancel one document · A journal entry's Total |
| Batch actions | Sub-processes: Confirm one document · Reset one document · Send one invoice |
| MyInvois | Send To MyInvois on Confirm · Sub-process: MyInvois Documents — the invoice follows |
| Other apps | Orders: Invoice Status when an invoice's Status changes · POS: the orders follow their invoice |

### Automations on Invoice Lines — 12

| What they do | Workflows |
|---|---|
| Totals and printing | Roll the lines up into the invoice · … when a line is deleted · Printed tax lines follow the invoice lines · … when an invoice line is deleted |
| Accounts, taxes and price | Fill the account of a new line · Fill the account when the Product changes · The price follows the Unit · Keep the line's tax ids · Sub-process: Account Mapping for a line without a product |
| Credit notes | Sub-processes: Credit Note — one line · Turn a product line's quantity around |
| Other apps | Orders: Invoice Status when an invoice line is deleted |

All 48 workflows are published and all are Casimir Chiong Ming Yuan's, built between 16 Sep and 9 Dec 2026. This read
lists fields, buttons and workflows; it does not show form placement beyond the row order, field permissions or the
rules on the form.

## Worksheets
### Dashboards

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| POS System | 1 | 14 | 0 |  |

### Sales

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Orders | 47 | 75 | 28 | 1 |
| Order Lines | 136 | 66 | 22 | 2 |

### CRM

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Leads | 0 | 29 | 8 |  |
| Sales Teams | 2 | 7 | 0 |  |
| Campaigns | 1 | 4 | 0 |  |
| Mediums | 5 | 2 | 0 |  |
| Sources | 8 | 1 | 0 |  |
| CRM Tags | 1 | 2 | 0 |  |
| Lost Reasons | 3 | 2 | 0 |  |
| Stages | 4 | 7 | 0 |  |

### Inventory

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Transfer | 263 | 52 | 30 | 4 |
| Batch Transfers | 8 | 19 | 6 | 1 |
| Scrap | 21 | 26 | 3 | 1 |
| Lots & Serial Numbers | 49 | 15 | 3 | 2 |
| Packages | 26 | 28 | 7 |  |
| Warehouses | 11 | 12 | 5 | 2 |
| Locations | 29 | 25 | 4 | 2 |
| Operation Types | 39 | 45 | 0 |  |
| Package Types | 1 | 16 | 1 | 1 |
| Storage Categories | 7 | 8 | 2 | 2 |
| Scrap Reasons | 1 | 4 | 0 |  |
| Return Reasons | 5 | 4 | 0 |  |
| Routes | 14 | 12 | 0 |  |
| Reordering Rules | 8 | 28 | 6 |  |
| Putaway Rules | 13 | 11 | 0 |  |
| Stock Moves | 340 | 71 | 26 | 1 |
| Stock Move Lines | 358 | 50 | 23 | 2 |
| Stock Balances | 215 | 45 | 10 |  |
| Stock Rules | 9 | 19 | 0 |  |
| Storage Capacity Lines | 6 | 7 | 0 |  |
| Package History | 43 | 22 | 0 |  |
| Stock References | 0 | 4 | 1 | 1 |
| Scan Requests | 3 | 11 | 1 |  |
| Inventory Commands | 214 | 18 | 0 |  |
| Inventory Policies | 0 | 19 | 0 |  |
| Stock Ledger | 312 | 12 | 0 |  |

### Contacts

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Contacts | 24 | 52 | 12 |  |
| Companies | 1 | 46 | 4 |  |
| Contact Tags | 10 | 7 | 0 |  |
| Countries | 251 | 7 | 0 |  |
| States | 2,130 | 7 | 1 |  |
| Country Groups | 10 | 4 | 0 |  |
| MSIC Codes | 1,174 | 3 | 0 |  |

### Products

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Products | 26 | 35 | 6 |  |
| Product Variants | 32 | 27 | 4 |  |
| Pricelists | 1 | 9 | 4 |  |
| Price Rules | 0 | 26 | 3 |  |
| Units & Packagings | 30 | 11 | 2 |  |
| Product Categories | 7 | 14 | 0 |  |

### Invoicing

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Chart of Accounts | 264 | 23 | 7 |  |
| Taxes | 35 | 33 | 3 |  |
| Journals | 11 | 21 | 4 |  |
| Fiscal Positions | 5 | 18 | 2 |  |
| Fiscal Position Accounts | 0 | 9 | 0 |  |
| Payment Methods | 3 | 6 | 0 |  |
| Payment Method Lines | 7 | 16 | 0 |  |
| Payment Terms | 10 | 12 | 2 |  |
| Invoices | 67 | 120 | 36 |  |
| Invoice Lines | 93 | 46 | 12 |  |
| MyInvois Documents | 2 | 26 | 9 |  |
| Payments | 25 | 23 | 11 |  |
| Payment Term Lines | 11 | 7 | 0 |  |
| Incoterms | 11 | 5 | 2 |  |
| Journal Items | 192 | 34 | 3 |  |
| Reconciliations | 25 | 23 | 1 |  |
| Accounting Reports | 1 | 43 | 7 |  |
| Report Lines | 1 | 35 | 3 |  |
| Valuation Adjustments | 3 | 14 | 0 |  |

### Activities

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| Activities | 25 | 26 | 6 |  |
| Activity Types | 5 | 17 | 0 |  |
| Activity Plans | 2 | 5 | 0 |  |
| Recurring Plans | 0 | 4 | 0 |  |
| Activity Plan Steps | 4 | 10 | 1 |  |
| Activity Plan Launches | 22 | 23 | 6 | 4 |

### Point of Sale (POS)

| Worksheet | Records | Fields | Workflows | Closed |
|---|---:|---:|---:|---:|
| POS Configs | 1 | 28 | 2 |  |
| POS Payment Methods | 2 | 13 | 1 |  |
| POS Categories | 0 | 8 | 0 |  |
| Product Combos | 0 | 8 | 0 |  |
| Coins & Bills | 10 | 3 | 0 |  |
| POS Notes | 0 | 4 | 0 |  |
| POS Presets | 2 | 10 | 0 |  |
| POS Printers | 0 | 9 | 0 |  |
| Sessions | 4 | 33 | 10 |  |
| POS Orders | 15 | 44 | 15 |  |
| POS Payments | 15 | 14 | 5 |  |
| Cash Moves | 0 | 8 | 1 |  |
| Counted by Method | 0 | 9 | 1 |  |
| POS Order Lines | 27 | 23 | 4 |  |
| Pack Operation Lots | 2 | 6 | 2 |  |
| Combo Items | 0 | 5 | 0 |  |


## Closed workflows

| Worksheet | Workflow | Last changed |
|---|---|---|
| Activity Plan Launches | Process Activity Plan Launch | 2026-09-23 |
| Activity Plan Launches | Create Activity From Launch Step | 2026-09-23 |
| Activity Plan Launches | Unnamed Subprocess | 2026-09-23 |
| Activity Plan Launches | Unnamed Subprocess | 2026-09-23 |
| Batch Transfers | Transfers | 2026-10-07 |
| Locations | Putaway Rules | 2026-10-07 |
| Locations | Products | 2026-10-07 |
| Lots & Serial Numbers | Location | 2026-10-07 |
| Lots & Serial Numbers | Inventory Sub - expiry alert for one lot | 2026-11-17 |
| — | Unnamed Workflow | 2026-10-29 |
| Order Lines | Tax-included price from the product | 2026-11-09 |
| Order Lines | Inventory Sub - Sales line to Stock Move | 2026-11-16 |
| Orders | Deliver | 2026-11-16 |
| Package Types | Add a Capacity | 2026-10-07 |
| Scrap | Stock Operation | 2026-10-07 |
| Stock Move Lines | Inventory Sub - ledger rows for one posted line | 2026-11-17 |
| Stock Move Lines | Inventory Sub - ledger rows for one posted line | 2026-11-17 |
| Stock Moves | Detailed Operations | 2026-10-07 |
| Stock References | Stock Moves | 2026-10-07 |
| Storage Categories | Locations | 2026-10-07 |
| Storage Categories | Add a Capacity | 2026-10-07 |
| Transfer | Moves | 2026-10-07 |
| Transfer | Returns | 2026-10-07 |
| Transfer | Batch | 2026-10-07 |
| Transfer | Add a Product | 2026-10-07 |
| Warehouses | Routes | 2026-10-07 |
| Warehouses | Routes | 2026-10-23 |
