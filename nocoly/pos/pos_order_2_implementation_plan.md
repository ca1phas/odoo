# Phase 5 POS: Order 2 Implementation Plan
## (POS Orders → POS Order Lines → POS Payments)

## Goal Description
Build Order 2 of the Point of Sale back office in the CRM master app (appId: `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`), conforming strictly to Odoo 20.0 Community reference semantics and the settled design decisions from `/grill-me`.

The exit condition defined in [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md) is:
> **One sample order has correct products, quantity, tax, rounding, total, and payment allocation.**

---

## User Review Required

> [!IMPORTANT]
> **Zero Schema Mutation on Existing Tables**:
> All associations from the new POS worksheets (`POS Orders`, `POS Order Lines`, `POS Payments`) to existing team tables (`Contacts`, `Products`, `Product Variants`, `Taxes`, `Companies`, `Journals`) are strictly unidirectional (`bidirectional: false`). No reverse relation fields will be injected into any pre-existing worksheets.

> [!NOTE]
> **Subgroup & Visibility Alignment**:
> Following user grill-me approval:
> 1. `POS Orders` (`pos_orders`) is placed in subgroup **Operations** (`6ad9b0ee2271f4723cb3b904`) and shown on PC & Mobile (`displayType: 1`).
> 2. `POS Order Lines` (`pos_order_lines`) is placed in subgroup **Operations** (`6ad9b0ee2271f4723cb3b904`), hidden from the sidebar (`displayType: 2`), and mounted as an inline subtable within `POS Orders`.
> 3. `POS Payments` (`pos_payments`) is placed in subgroup **Operations** (`6ad9b0ee2271f4723cb3b904`) and shown in the sidebar (`displayType: 1`), as well as mounted as a subtable/tab on `POS Orders`.

---

## Open Questions
None. All material architecture choices (worksheet placement, calculation model, payment dialog action, and lifecycle transitions) were systematically vetted and approved during the `/grill-me` session.

---

## Proposed Changes

### Data Model & Relationship Topology

```mermaid
erDiagram
    POS_SESSIONS ||--o{ POS_ORDERS : "session_id (bidirectional)"
    RES_PARTNER ||--o{ POS_ORDERS : "partner_id (customer, unidirectional)"
    RES_COMPANY ||--o{ POS_ORDERS : "company_id (unidirectional)"
    
    POS_ORDERS ||--|{ POS_ORDER_LINES : "order_id (bidirectional)"
    PRODUCT_PRODUCT ||--o{ POS_ORDER_LINES : "product_id (unidirectional)"
    ACCOUNT_TAX ||--o{ POS_ORDER_LINES : "tax_id (unidirectional)"
    
    POS_ORDERS ||--o{ POS_PAYMENTS : "pos_order_id (bidirectional)"
    POS_PAYMENT_METHODS ||--o{ POS_PAYMENTS : "payment_method_id (unidirectional)"
```

---

### Component 1: POS Orders

#### [NEW] Worksheet `POS Orders`
- **Worksheet Name**: `POS Orders`
- **Alias**: `pos_orders`
- **Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)
- **Subgroup**: `Operations` (`6ad9b0ee2271f4723cb3b904`)
- **Button Name**: `Order`
- **Display Type**: `1` (Shown in sidebar)

| Field Name | Alias | Type | Layout (row, span) | Configuration & Rules |
|---|---|---|---|---|
| Order Reference | `biz_ord_name` | AutoNumber | (0, 6) | `isTitle: true`, format: `POS/{yyyy}/{mm}/{sequence:5}` |
| Session | `biz_ord_session_id` | Relation | (0, 6) | Target: `Sessions` (`6ad9aacbcf181d9d863397cc`), `required: true`, `bidirectional: true` |
| Customer | `biz_ord_partner_id` | Relation | (1, 6) | Target: `Contacts` (`6aa8a3b34a22ad87b728c4fe`), `bidirectional: false`, displayMode: `dropdown` |
| Order Date | `biz_ord_date_order` | DateTime | (1, 6) | Format: `YYYY-MM-DD HH:mm:ss`, default: `now` |
| Cashier | `biz_ord_user_id` | Collaborator | (2, 6) | Default: `currentUser` |
| Status | `biz_ord_state` | Dropdown | (2, 6) | Options: `New` (#FFE7B1), `Paid` (#00C345), `Posted` (#2D46C4), `Cancelled` (#484848); default: `New`, `isColorOptions: true`, read-only on form |
| Company | `biz_ord_company_id` | Relation | (3, 6) | Target: `Companies` (`6ad980d7021d1ae0606cc6d8`), `bidirectional: false` |
| Untaxed Amount | `biz_ord_amount_untaxed` | Rollup | (4, 4) | Relation: `Order Lines`, target: `biz_line_subtotal`, `calcType: sum`, Currency `MYR` |
| Taxes | `biz_ord_amount_tax` | Rollup | (4, 4) | Relation: `Order Lines`, target: `biz_line_tax_amount`, `calcType: sum`, Currency `MYR` |
| Total | `biz_ord_amount_total` | Rollup | (4, 4) | Relation: `Order Lines`, target: `biz_line_total`, `calcType: sum`, Currency `MYR` |
| Amount Paid | `biz_ord_amount_paid` | Rollup | (5, 4) | Relation: `Payments`, target: `biz_pmt_amount`, `calcType: sum`, Currency `MYR` |
| Change / Return | `biz_ord_amount_return` | Formula | (5, 4) | `IF($biz_ord_amount_paid$ > $biz_ord_amount_total$, $biz_ord_amount_paid$ - $biz_ord_amount_total$, 0)`, Currency `MYR` |
| Balance Due | `biz_ord_amount_due` | Formula | (5, 4) | `IF($biz_ord_amount_total$ > $biz_ord_amount_paid$, $biz_ord_amount_total$ - $biz_ord_amount_paid$, 0)`, Currency `MYR` |
| Customer Note | `biz_ord_customer_note` | Text | (6, 12) | `textMode: multiLine` |
| Internal Note | `biz_ord_internal_note` | Text | (7, 12) | `textMode: multiLine` |

---

### Component 2: POS Order Lines

#### [NEW] Worksheet `POS Order Lines`
- **Worksheet Name**: `POS Order Lines`
- **Alias**: `pos_order_lines`
- **Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)
- **Subgroup**: `Operations` (`6ad9b0ee2271f4723cb3b904`)
- **Button Name**: `Line`
- **Display Type**: `2` (Hidden from sidebar; viewed inside POS Orders)

| Field Name | Alias | Type | Layout (row, span) | Configuration & Rules |
|---|---|---|---|---|
| Line ID | `biz_line_name` | AutoNumber | (0, 6) | `isTitle: true`, format: `POL/{sequence:6}` |
| Order | `biz_line_order_id` | Relation | (0, 6) | Target: `POS Orders` (`pos_orders`), `required: true`, `bidirectional: true` |
| Product | `biz_line_product_id` | Relation | (1, 6) | Target: `Product Variants` (`6aa90c161204328eb1af1b82`), `bidirectional: false`, `required: true` |
| Unit Price | `biz_line_price_unit` | Currency | (1, 6) | Code: `MYR`, precision: 2, `required: true` |
| Quantity | `biz_line_qty` | Number | (2, 6) | Precision: 2, default: `1` |
| Discount (%) | `biz_line_discount` | Number | (2, 6) | Precision: 2, default: `0` |
| Tax | `biz_line_tax_id` | Relation | (3, 6) | Target: `Taxes` (`6aad1034805aef703286ac2f`), `bidirectional: false` |
| Tax Rate (%) | `biz_line_tax_rate` | Lookup | (3, 6) | Source: `Tax -> Amount` (`6aad104e7d58b0f4493141fc`) |
| Subtotal (Tax Excl.) | `biz_line_subtotal` | Formula | (4, 4) | Expression: `$biz_line_price_unit$ * $biz_line_qty$ * (1 - $biz_line_discount$ / 100)`, precision: 2 |
| Tax Amount | `biz_line_tax_amount` | Formula | (4, 4) | Expression: `$biz_line_subtotal$ * ($biz_line_tax_rate$ / 100)`, precision: 2 |
| Total (Tax Incl.) | `biz_line_total` | Formula | (4, 4) | Expression: `$biz_line_subtotal$ + $biz_line_tax_amount$`, precision: 2 |
| Note | `biz_line_note` | Text | (5, 12) | `textMode: singleLine` |

---

### Component 3: POS Payments

#### [NEW] Worksheet `POS Payments`
- **Worksheet Name**: `POS Payments`
- **Alias**: `pos_payments`
- **Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)
- **Subgroup**: `Operations` (`6ad9b0ee2271f4723cb3b904`)
- **Button Name**: `Payment`
- **Display Type**: `1` (Shown in sidebar)

| Field Name | Alias | Type | Layout (row, span) | Configuration & Rules |
|---|---|---|---|---|
| Payment Reference | `biz_pmt_name` | AutoNumber | (0, 6) | `isTitle: true`, format: `PAY/{yyyy}/{sequence:5}` |
| POS Order | `biz_pmt_order_id` | Relation | (0, 6) | Target: `POS Orders` (`pos_orders`), `required: true`, `bidirectional: true` |
| Payment Method | `biz_pmt_method_id` | Relation | (1, 6) | Target: `POS Payment Methods` (`6ad9aa9f021d1ae0606ccf5b`), `bidirectional: false`, `required: true` |
| Amount | `biz_pmt_amount` | Currency | (1, 6) | Code: `MYR`, precision: 2, `required: true` |
| Payment Date | `biz_pmt_date` | DateTime | (2, 6) | Format: `YYYY-MM-DD HH:mm:ss`, default: `now` |
| Cashier | `biz_pmt_user_id` | Collaborator | (2, 6) | Default: `currentUser` |
| Card / Payment Ref | `biz_pmt_ref` | Text | (3, 12) | Card last 4 digits, terminal slip, or transaction reference |

---

### Component 4: Custom Actions & Workflows

#### 1. Custom Action: "Register Payment"
- **Worksheet**: `POS Orders`
- **Button Name**: `Register Payment`
- **Type**: `triggerWorkflow` (or `createRecord` dialog targeting `POS Payments`)
- **Color**: `#00C345`
- **Condition**: Only visible/enabled when `biz_ord_state == 'draft'`
- **Dialog Inputs**:
  - `Payment Method` (`biz_pmt_method_id`): Select from `POS Payment Methods`
  - `Amount` (`biz_pmt_amount`): Defaults to remaining `Balance Due` (`biz_ord_amount_due`)
  - `Reference` (`biz_pmt_ref`): Optional payment note / transaction reference

#### 2. Workflow: `WF_POS_Order_AutoPaid`
- **Trigger**: Record updated or payment added on `POS Orders`
- **Condition**: `biz_ord_amount_paid >= biz_ord_amount_total` AND `biz_ord_amount_total > 0` AND `biz_ord_state == 'draft'`
- **Action**:
  - Update `POS Orders.biz_ord_state = 'paid'` ("Paid")
  - Log audit note: *"Order fully paid. Total: [amount_total] MYR, Paid: [amount_paid] MYR, Change: [amount_return] MYR."*

---

## Verification Plan

### Test Isolation with Sample Data
1. **Sample Product Variant Selection**:
   - Query existing `Product Variants` (`6aa90c161204328eb1af1b82`) to pick an existing active item (e.g. `[SAMPLE] Office Desk` or standard variant).
2. **Sample Tax Selection**:
   - Query existing `Taxes` (`6aad1034805aef703286ac2f`) for standard SST (e.g. `SST 6%` or `SST 10%`).
3. **Execution Walkthrough**:
   - **Step 1**: Create `[SAMPLE] Order 1` linked to active Session `POS/2026/00002`.
   - **Step 2**: Add 2 Order Lines:
     - Line 1: Qty 2 @ 100.00 MYR, 10% Discount, 6% SST. Expected subtotal: 180.00, Tax: 10.80, Line Total: 190.80.
     - Line 2: Qty 1 @ 50.00 MYR, 0% Discount, 6% SST. Expected subtotal: 50.00, Tax: 3.00, Line Total: 53.00.
   - **Step 3**: Verify `POS Orders` aggregates:
     - Untaxed Amount: 230.00 MYR
     - Total Tax: 13.80 MYR
     - Order Total: 243.80 MYR
   - **Step 4**: Trigger "Register Payment":
     - Payment 1: 150.00 MYR via Bank. Order remains `New` (draft), Balance Due: 93.80 MYR.
     - Payment 2: 100.00 MYR via Cash. Amount Paid: 250.00 MYR.
   - **Step 5**: Verify State Machine:
     - State transitions automatically to `Paid` (`paid`).
     - Change / Return displays 6.20 MYR.
     - Balance Due displays 0.00 MYR.

---

## Non-Interference Guarantee
- `Contacts` (`6aa8a3b34a22ad87b728c4fe`): Unidirectional relation only.
- `Products` (`6aa8ea0c4a22ad87b728cf0b`) & `Product Variants` (`6aa90c161204328eb1af1b82`): Unidirectional relation only.
- `Taxes` (`6aad1034805aef703286ac2f`): Unidirectional relation only.
- `Companies` (`6ad980d7021d1ae0606cc6d8`): Unidirectional relation only.
- `POS Configs` (`6ad9aab28b55cec05721f228`) & `POS Payment Methods` (`6ad9aa9f021d1ae0606ccf5b`): Unidirectional relation only.
- `Sessions` (`6ad9aacbcf181d9d863397cc`): Bidirectional with `POS Orders` to allow viewing orders within a session.
