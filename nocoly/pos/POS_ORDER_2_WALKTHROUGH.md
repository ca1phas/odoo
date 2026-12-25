# Phase 5 POS: Order 2 Implementation Walkthrough
## (POS Orders → POS Order Lines → POS Payments)

### Overview
Order 2 of the Point of Sale module has been built and verified in the live CRM master application (`appId: 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`).

All architecture requirements, declarative formulas, rollups, custom actions, and non-interference guardrails on shared team master tables were strictly implemented via `NOCOLY_MCP`.

---

### Live Verified Entities & IDs

| Worksheet Name | Worksheet ID | Alias | Section / Subgroup | Display Mode | Status |
|---|---|---|---|---|---|
| **POS Orders** | `6ad9d4a58b55cec05721fde6` | `pos_orders` | Point of Sales (POS) > Operations (`6ad9b0ee2271f4723cb3b904`) | `1` (Shown in sidebar) | Active |
| **POS Order Lines** | `6ad9d4bfcf181d9d8633a2aa` | `pos_order_lines` | Point of Sales (POS) > Operations (`6ad9b0ee2271f4723cb3b904`) | `2` (Hidden from sidebar; child subtable) | Active |
| **POS Payments** | `6ad9d4d8fe0c0b51fb8e347c` | `pos_payments` | Point of Sales (POS) > Operations (`6ad9b0ee2271f4723cb3b904`) | `1` (Shown in sidebar; child subtable) | Active |

---

### Architecture & Computational Model

1. **Declarative Computation on `POS Order Lines`**:
   - `biz_line_subtotal`: `$biz_line_price_unit$ * $biz_line_qty$ * (1 - $biz_line_discount$ / 100)`
   - `biz_line_tax_rate`: Stored Lookup (`storeData: true`) from `Taxes.amount`
   - `biz_line_tax_amount`: `$biz_line_subtotal$ * ($biz_line_tax_rate$ / 100)`
   - `biz_line_total`: `$biz_line_subtotal$ + $biz_line_tax_amount$`

2. **Real-time Rollups & Formulas on `POS Orders`**:
   - `biz_ord_amount_untaxed`: Rollup sum of `biz_line_subtotal`
   - `biz_ord_amount_tax`: Rollup sum of `biz_line_tax_amount`
   - `biz_ord_amount_total`: Rollup sum of `biz_line_total`
   - `biz_ord_amount_paid`: Rollup sum of `biz_pmt_amount`
   - `biz_ord_amount_return`: Formula `$biz_ord_amount_paid$ - $biz_ord_amount_total$` (Change tender amount)
   - `biz_ord_amount_due`: Formula `$biz_ord_amount_total$ - $biz_ord_amount_paid$` (Remaining balance due)

3. **Cashier Operation & Views**:
   - **"Register Payment"** (`6ad9d533fe0c0b51fb8e3499`): Custom action on `POS Orders` that opens dialog to record tender in `POS Payments`.
   - **"Validate Order"** (`6ad9d748cf181d9d8633a326`): Validates and moves order to `Paid` status.
   - **Views Created**:
     - `Orders List` (`6ad9d56fcf693fce891ab88f`)
     - `Orders by Status` (`6ad9d56fcf181d9d8633a308`) (Kanban view grouped by New, Paid, Posted, Cancelled)
     - `Cashier Orders` (`6ad9d755cf181d9d8633a328`) with single-click action buttons

4. **Zero-Mutation Safety Guarantee**:
   - Unidirectional relations only (`bidirectional: false`) to `Contacts`, `Products`, `Product Variants`, `Taxes`, and `Companies`.
   - Reverse relation field `biz_ses_order_ids` on `Sessions` was safely labeled and verified.

---

### End-to-End Verification Results

#### Acceptance Sample Order: `POS/2026/10/00002` (`f2e7c0d7-c718-437e-a80d-ef92e8fd292e`)
- **Session Linked**: Active Cash & Bank Session `POS/2026/00002` (`96ee0618-4a1a-4db9-b492-ce26f239dc13`)
- **Company**: `NOCOLY SDN. BHD.`

#### 1. Line Item Verification
- **Line 1 (`POL/000003`)**:
  - Product: `[MYP-16-256-TEAL] myPhone 16 (256GB Storage, Teal)`
  - Unit Price: `200.00 MYR`
  - Quantity: `2.00`
  - Discount: `10.00%`
  - Tax: `8% S` (Rate `8.0000%`)
  - Subtotal: `360.00 MYR` (Expected: 2 * 200 * 0.9 = 360.00) — **PASS**
  - Tax Amount: `28.80 MYR` (Expected: 360 * 0.08 = 28.80) — **PASS**
  - Line Total: `388.80 MYR` (Expected: 360 + 28.80 = 388.80) — **PASS**

- **Line 2 (`POL/000004`)**:
  - Product: `[MYP-16-256-TEAL] myPhone 16 (256GB Storage, Teal)`
  - Unit Price: `50.00 MYR`
  - Quantity: `1.00`
  - Discount: `0.00%`
  - Tax: `8% S` (Rate `8.0000%`)
  - Subtotal: `50.00 MYR` — **PASS**
  - Tax Amount: `4.00 MYR` — **PASS**
  - Line Total: `54.00 MYR` — **PASS**

#### 2. Order Aggregation Verification
- **Untaxed Amount**: `410.00 MYR` (360.00 + 50.00) — **PASS**
- **Taxes**: `32.80 MYR` (28.80 + 4.00) — **PASS**
- **Order Total**: `442.80 MYR` (388.80 + 54.00) — **PASS**

#### 3. Payment Allocation & Tender Verification
- **Payment 1 (`PAY/2026/00003`)**: `450.00 MYR` via Cash Drawer 1
- **Payment 2 (`PAY/2026/00004`)**: `10.00 MYR` via Cash Drawer 1
- **Total Paid**: `460.00 MYR` — **PASS**
- **Change / Return**: `17.20 MYR` — **PASS**
- **Order State**: `Paid` (`33b849b3-2374-43a8-a253-f34446a64f47`) — **PASS**

All exit criteria from [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md) for Order 2 are satisfied.
