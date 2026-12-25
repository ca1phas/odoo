# Phase 5 POS Build Plan

## Goal

Build the Point of Sale back office in the existing CRM master app, in dependency order, and prove one complete transaction:

POS Payment Methods → POS Configs → Sessions → POS Orders → POS Order Lines → POS Payments → session close and reconciliation.

POS Categories, Bills, Notes, Presets, and Printers follow the configuration needs. Combo Choices and Combo Items follow the order-line design. Pack Operation Lots and the Inventory bridge come after the stock interface is agreed.

## Scope and decisions

| Item | Decision |
|---|---|
| Reference behavior | Odoo 20.0 Community, as specified by the current replication plan |
| Local comparison | Odoo 19.0 Community is available locally; record any differences, but do not silently replace the Odoo 20 acceptance behavior |
| Target app | Nocoly organization Nocoly, master app CRM |
| Existing starter | Reuse the existing empty POS Payment Methods worksheet; do not create a duplicate or rename the separate accounting Payment Methods worksheet |
| First implementation slice | Order 1: POS Payment Methods → POS Configs → Sessions |
| First end-to-end milestone | Continue through POS Orders, POS Order Lines, POS Payments, and session close/reconciliation |
| Out of scope for this first milestone | Cashier touchscreen, offline mode, payment-terminal integration, physical printer operation, refunds, and Inventory posting |
| Sample records | Use clearly labelled SAMPLE data only; never imply real payment or accounting activity |

The plan file showed 12 POS worksheets plus Combo Choices and Combo Items as unbuilt on 22 October 2026. A later live inspection found a POS section and a blank starter Payment Methods worksheet, with no records. Recheck the app before each build step because live configuration can change.

## Build sequence

| Order | Worksheets and behavior | Exit condition |
|---|---|---|
| 1 | POS Payment Methods → POS Configs → Sessions; include configuration checks and a controlled open-session action | A valid configuration opens one session with the correct starting state, operator, time, and opening cash when cash control applies |
| 2 | POS Orders → POS Order Lines → POS Payments | One sample order has correct products, quantity, tax, rounding, total, and payment allocation |
| 3 | Session close and reconciliation across orders and payments | Expected payment totals can be compared with counted amounts, differences are visible, and a session cannot be marked closed without the defined close checks |
| 4 | POS Categories, Bills, Notes, Presets, Printers | Each worksheet has its Odoo 20 purpose, required relationships, and verified saved values; confirm the meaning of Bills against the Odoo model pos.bill before modeling it |
| 5 | Combo Choices → Combo Items | A sample combo has valid choices and items and is represented in an order as agreed with Odoo 20 |
| 6 | Pack Operation Lots and Inventory bridge | The Inventory owner agrees the interface; stock posting, refund reversal, idempotency, and failure recovery pass acceptance |

Do not label Order 1 alone as a complete POS transaction. It establishes the payment configuration and session foundation. The first full transaction is accepted only after Orders, Order Lines, Payments, and session close/reconciliation are complete.

## Order 1 design

Reuse the current starter worksheet for POS Payment Methods and append the business fields it needs. Keep existing generated/system fields intact. Use existing Journals and Companies through relations; do not copy their data into new POS text fields.

### POS Payment Methods

Model the Odoo 20 payment method setup needed by POS:

- Name (title), payment type (Cash / Bank / Customer Account), integration type (None required / Terminal / External QR / Cash Machine / Bank QR when supported), sequence, active status, and optional image.
- Journal relation for accounting-backed methods; enforce the Odoo compatibility rule that Cash uses a cash journal and Bank uses a bank journal.
- Optional outstanding and intermediary/receivable account relations only when the shared account model and the agreed accounting behavior support them. Do not invent account records.
- Currency and company scope must follow the current Odoo 20 reference and the existing shared models.

For Order 1 acceptance, keep payment integrations unconfigured. No real terminal or QR provider is connected.

### POS Configs

Model the minimum configuration needed to open a session:

- Name (title), company relation, POS journal relation, payment-method relations, active status, and cash-control setting derived from the selected methods.
- Require at least one compatible payment method; allow at most one cash method.
- A cash payment method is dedicated to one POS configuration. Bank methods may be shared where the reference permits.
- Validate company and currency compatibility using available source fields. If a required shared field or validation cannot be represented in HAP, record that as an explicit acceptance gap rather than guessing.

### Sessions

Model the opening side needed by the milestone:

- Session reference (title), POS Config relation, Opened By (current user by default), Opening Date/Time, status, Opening Cash Counted when cash control applies, and Opening Notes.
- Start in Opening Control. Successful opening moves to In Progress and records the opening time and operator.
- A bank-only setup has no cash opening amount or cash statement.
- Repeating an open request must reuse the existing non-closed session for that configuration. Opening confirmation must not reset the first opening time or cash count.
- A configuration cannot have more than one non-closed session. Odoo 20 uses a database row lock for concurrent opens; design and test a server-enforced HAP equivalent before claiming duplicate/concurrency acceptance.
- Keep closing fields and the Closed & Posted state read-only until the Order 3 close and reconciliation behavior is designed. Never let users manually set a session to Closed & Posted.

## Business rules from the Odoo 20 source

The local Odoo 20 source confirms these rules for this slice:

- A session requires a POS configuration and opening user. A new session begins in Opening Control.
- Only one non-closed session may exist for a POS configuration. Opening an existing configuration reuses its current session, and Odoo takes a row lock around the open path.
- Opening requires at least one payment method. A configuration can use no more than one cash method.
- A cash method belongs to one configuration, and a cash journal cannot back multiple cash methods.
- Cash methods require a cash journal; bank methods require a bank journal. Company and currency compatibility are checked.
- Opening confirmation is idempotent. A repeated confirmation does not reset opening time, sequence, or cash.
- Cash opening has accounting effects in Odoo. A HAP opening-cash field is only a count until the statement and difference-posting behavior is implemented; do not call it posted accounting.
- Do not expose Closed & Posted as a user-editable status. Session closing performs order and accounting checks.

Reference source files:

- /opt/odoo20/server/addons/point_of_sale/models/pos_payment_method.py
- /opt/odoo20/server/addons/point_of_sale/models/pos_config.py
- /opt/odoo20/server/addons/point_of_sale/models/pos_session.py

## Inventory interface boundary

The initial transaction milestone may finish without stock posting. Before Order 6, agree and document:

- Source fields: product variant, quantity, location, POS order reference, and lot/serial information when required.
- Posting trigger and the order/session state that permits posting.
- One stable source key so retries cannot post the same sale twice.
- Refund/cancellation reversal behavior.
- Visible failure state, retry ownership, and recovery procedure.

The current Inventory snapshot has a disabled, empty Command Coordinator, so it is not yet an accepted POS writer.

## Work files and actions

| File | Action |
|---|---|
| plan.md | This plan and its decisions, object sequence, and acceptance gates |
| CONTEXT.md | Record the current phase, last completed build step, and verified live IDs after each meaningful phase |
| Live Nocoly CRM app | Reinspect before mutation; extend Payment Methods, then create POS Configs and Sessions in order |

No workflow, sample record, payment, or inventory posting should be created until its fields and effects have been reviewed against the live app and the reference behavior.

## Verification

For each object, read back the full field schema and confirm required fields, relations, options, defaults, visibility, and title field. Confirm saved records by reading them back. Do not treat an API success response as proof of persistence.

### Order 1 checks

1. A compatible configuration with at least one bank method opens a session in Opening Control.
2. A configuration with no payment method is rejected.
3. A configuration with two cash methods is rejected.
4. A cash method cannot be attached to multiple configurations.
5. Cash and bank journal type mismatches are rejected.
6. Company/currency mismatches are rejected where source fields allow enforcement.
7. Repeated open requests reuse one active session.
8. Repeated opening confirmation preserves the original time and opening amount.
9. A bank-only session has no cash opening amount.
10. The closed state cannot be set by direct record editing.
11. If simultaneous requests cannot be tested or safely constrained in HAP, report concurrency control as unverified and stop before claiming Order 1 acceptance.

### End-to-end milestone checks

1. Create one labelled SAMPLE order with one existing product variant.
2. Verify quantity, unit price, tax, rounding, and order total against Odoo 20.
3. Record one payment and verify the paid amount and order state.
4. Close the session through the designed close process.
5. Compare expected and counted payment totals; verify any difference is visible.
6. Read back the order, line, payment, session, and accounting-facing references.

## Completion criteria

Order 1 is complete when the three worksheets are wired and read back, all Order 1 checks pass, and one valid configuration can open and confirm a session without duplicate active sessions.

The first POS transaction milestone is complete only after Orders, Order Lines, Payments, and the close/reconciliation path also pass the end-to-end checks above. Inventory posting, refunds, hardware, roles, and live browser acceptance remain separately named work until tested.


---

# Phase 5 POS: End-to-End Integration & Smart Terminal Dashboard Plan

## Objectives
1. **Link Orders 1 Through 6**: Validate and enforce the operational link across all POS entities:
   - POS Configs -> Sessions -> POS Orders -> POS Order Lines -> POS Payments -> Pack Operation Lots -> Inventory Transfers -> Session Close & Reconciliation.
2. **Business Rules & Validations**:
   - Total amount paid must equal or exceed order total for order validation.
   - Combos, child lines, surcharges, and dining preset service fees (+10% on Dine-in) correctly aggregate into the order total.
   - Serialized items require lot/serial selection before inventory delivery.
   - Session closing blocks if active draft orders remain; closing difference reflects counted vs expected cash.
3. **Dashboards Custom Page ("POS Smart Terminal")**:
   - Create a native custom page under section **Dashboards** (`6aba24fae320fa9d4cd87cb6`).
   - Use serverless native HAP components: Section header, rapid cashier action buttons, rich-text POS simulation code block, and real-time live views of Sessions and Orders.
