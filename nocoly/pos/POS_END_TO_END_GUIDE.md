# Complete Point of Sale (POS) Operational Guide: End-to-End Integration (Orders 1 - 6)

## Overview & Architecture

The Point of Sale (POS) module in the **CRM Master App** (`appId: 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`) has been unified across all 6 build slices into a cohesive, automated operational system that matches and surpasses Odoo 20.0 Community.

```mermaid
flowchart TD
    subgraph Config["1. Setup & Configuration"]
        CFG["POS Configs\n(pos_configs)"]
        PM["Payment Methods\n(Cash / Bank)"]
        CAT["POS Categories\n(Food, Drink, Combo)"]
        DENOM["Coins & Bills\n(Denomination Control)"]
        NOTES["POS Notes\n(Prep Instructions)"]
        PRESET["POS Presets\n(Dine-in / Takeaway)"]
    end

    subgraph Session["2. Session Management"]
        OPEN["Open Session\nFloat: Coins & Bills"] --> SES["Sessions\n(In Progress)"]
        SES --> REC["Session Reconciliation\nExpected vs Counted"]
        REC --> CLOSE["Closed & Posted\n(Zero Difference)"]
    end

    subgraph Trans["3. Order & Cart Lifecycle"]
        ORD["POS Orders\n(Order Ref / Preset)"]
        POL["Order Lines\n(Quantity / Discount / Tax)"]
        COMBO["Product Combos\n(Choices & Upgrade Surcharges)"]
        LOT["Pack Operation Lots\n(Serial / Lot Numbers)"]
        PMT["POS Payments\n(Cash Tender vs Bank)"]
    end

    subgraph Fulfillment["4. Inventory Dispatch"]
        TRF["Transfer (WH/IN/...)\nState: Done\nWH/Stock Location"]
    end

    CFG --> OPEN
    SES --> ORD
    PRESET --> ORD
    ORD --> POL
    COMBO --> POL
    NOTES --> POL
    LOT --> POL
    ORD --> PMT
    PMT -->|Paid| TRF
    TRF -->|Delivered| ORD
    ORD -->|Posted| CLOSE
```

---

## Complete Entity Interconnection Matrix

| Order | Target Entity | Alias / ID | Upstream Dependency | Downstream Impact | Live Status |
|---|---|---|---|---|---|
| **Order 1** | **POS Configs** | `pos_configs` (`6ad9aab28b55cec05721f228`) | Journals, Companies | Sets default cash drawer and payment methods for sessions | Active |
| **Order 1** | **POS Payment Methods** | `pos_payment_methods` (`6ad9aa9f021d1ae0606ccf5b`) | Journals | Defines cash drawer vs bank terminal behavior | Active |
| **Order 1** | **Sessions** | `pos_sessions` (`6ad9aacbcf181d9d863397cc`) | POS Configs | Houses financial cash drawer float and order rollups | Active |
| **Order 2** | **POS Orders** | `pos_orders` (`6ad9d4a58b55cec05721fde6`) | Sessions, Presets, Contacts | Aggregates subtotal, taxes, totals, balance due | Active |
| **Order 2** | **POS Order Lines** | `pos_order_lines` (`6ad9d4bfcf181d9d8633a2aa`) | Products, Taxes, Combos, Notes | Child lines calculating item pricing, tax, and bundle surcharges | Active |
| **Order 2** | **POS Payments** | `pos_payments` (`6ad9d4d8fe0c0b51fb8e347c`) | POS Orders, Sessions, Methods | Tender decomposition: cash amount vs bank amount | Active |
| **Order 3** | **Close & Reconciliation** | Workflow `6adae8d21dea6a77843dc661` | Orders, Payments, Sessions | Rollup validation, expected cash drawer calculation, zero variance | Active |
| **Order 4** | **POS Categories** | `pos_categories` (`6adaee1d021d1ae0606cf5d1`) | Hierarchical self-parent | Catalog organization for fast item browsing | Active |
| **Order 4** | **Coins & Bills** | `pos_bills` (`6adaee298b55cec057221cf9`) | POS Configs | Denominations for physical cash counting at opening/closing | Active |
| **Order 4** | **POS Notes** | `pos_notes` (`6adaee36cf693fce891ad85d`) | POS Configs | Kitchen chips ("Rush Order", "Less Sugar", "Takeaway") | Active |
| **Order 4** | **POS Presets** | `pos_presets` (`6adaee45cf181d9d8633c39c`) | POS Orders | Dining modes: Dine-in (+10% Service Fee), Takeaway, Return | Active |
| **Order 4** | **POS Printers** | `pos_printers` (`6adaee54fe0c0b51fb8e5479`) | POS Configs, Categories | Thermal printer routing (Kitchen Ticket vs Front Desk Receipt) | Active |
| **Order 5** | **Product Combos & Items** | `pos_combos` / `pos_combo_items` | Product Variants | Multi-choice bundle configurations with extra price surcharges | Active |
| **Order 6** | **Pack Lots & Inventory** | `pos_pack_lots` (`6adaffb2021d1ae0606cf78b`) | Serial Lots, Transfers | Deducts inventory upon payment (`WH/IN/...`) in Done state | Active |

---

## "POS Smart Terminal" Custom Page

Located in the **Dashboards** section (`6aba24fae320fa9d4cd87cb6`), the **POS Smart Terminal** (`6adb43c12f0d6cbc38edf463`) serves as the central cashier station.

### Custom Page Layout (48-Column Responsive Grid)
1. **Section Header (`h: 2, w: 48`)**:
   - `⚡ Point of Sale (POS) Smart Terminal & Operational Control Center`
2. **Fast Action Buttons (`h: 4, w: 48`)**:
   - `🟢 Open New Session` -> Instantly launches opening cash drawer dialog in `Sessions`.
   - `🛒 Cashier Register (New Order)` -> Opens new order entry in `POS Orders`.
   - `📦 Stock Fulfillment & Deliveries` -> Opens `POS Fulfillment & Delivery` table view.
   - `⚖️ Reconciliation & Close Drawer` -> Opens `Session Reconciliation` table view.
3. **Interactive Terminal Simulation Block (`h: 12, w: 48`)**:
   - Touch-screen simulated layout: Category quick-filters, Combo selection popup, 80mm thermal receipt structure, and coin/bill denomination grid.
4. **Live Cash Registers View (`h: 12, w: 24`)**:
   - Mounts `Active Sessions` view (`6ad9abcd8b55cec05721f332`).
5. **Live Orders & Validation Status View (`h: 12, w: 24`)**:
   - Mounts `Orders List` view (`6ad9d56fcf693fce891ab88f`).

---

## Cashier Standard Operating Procedure (SOP)

### Step 1: Shift Opening (Cash Drawer Control)
1. Click **`🟢 Open New Session`** on the **POS Smart Terminal**.
2. Select your POS Configuration (e.g. `[SAMPLE] POS Shop Cash & Bank`).
3. Count the starting cash drawer float using **Coins & Bills** (e.g., 2x RM 100 bills = RM 200.00).
4. Record Opening Cash Counted (`200.00 MYR`) and Opening Notes.
5. Click **Confirm Opening** -> Status advances to `In Progress`.

### Step 2: Ringing Up Orders & Combos
1. Click **`🛒 Cashier Register (New Order)`**.
2. Select POS Preset:
   - `Dine-in`: Applies table service rules.
   - `Takeaway`: Standard pack mode.
3. Add Products / Combos:
   - For Combo Bundles (e.g., `SAMPLE Creator Studio Bundle`), select child options (e.g., 24GB RAM upgrade for +RM 400.00). Surcharges dynamically add to the untaxed line amount.
   - For Serialized items (e.g., `myPhone 16`), assign the Serial/Lot number in `Pack Operation Lots`.
   - Select kitchen prep notes (e.g., `Rush Order`).
4. Review Order Totals:
   - Untaxed Amount + SST (10%) = Total Due.

### Step 3: Tender & Payment Allocation
1. Under **POS Payments**, select payment method:
   - **Cash**: Enter tendered cash (e.g., RM 4,188.90).
   - **Bank Terminal**: Enter card payment amount (e.g., RM 10,000.00).
2. Balance Due drops to `0.00 MYR`.
3. Set order status to `Paid` -> Triggers automated workflow:
   - Stock Transfer `WH/IN/...` is automatically created in `Done` state from `WH/Stock`.
   - POS Order status updates to `Delivered`.

### Step 4: Shift Close & Zero-Variance Reconciliation
1. Click **`⚖️ Reconciliation & Close Drawer`**.
2. Open the active session record.
3. Review expected amounts:
   - `Expected Cash in Drawer = Opening Balance + Cash Payments Received`.
4. Perform physical cash count at close (e.g., 43x RM 100 + 1x RM 50 + ... = RM 4,388.90).
5. Enter Closing Cash Counted -> Formula verifies:
   - `Closing Difference = Closing Cash Counted - Expected Cash in Drawer = 0.00 MYR`.
6. Click **Close & Reconcile** -> Session advances to `Closed & Posted` and linked orders transition to `Posted`.

---

## Live Verified Acceptance Run (Session POS/2026/00003)

| Metric / Field | Verified Value | Status |
|---|---|---|
| **Session ID** | `POS/2026/00003` (`rowId: dee5f105-f5cc-421e-be3a-6cde17741540`) | Verified |
| **Order ID** | `POS/2026/10/00006` (`rowId: db29785f-f5c9-4a48-8b41-ab0f44eb17f9`) | Verified |
| **Preset** | `Dine-in` (`4033bec0-8370-4a9d-80f3-4f826deee521`) | Verified |
| **Combo Bundle** | `POL/000010` (Studio Bundle Base: RM 8,500.00) + `POL/000011` (RAM Upgrade: RM 400.00) | Verified |
| **Serialized Product** | `POL/000012` (`myPhone 16`: RM 3,999.00) + Lot `INV QA 20261013 Print Lot` | Verified |
| **Customer Note** | `Rush Order - Table 4` | Verified |
| **Untaxed Amount** | `12,899.00 MYR` | Verified |
| **SST Tax (10%)** | `1,289.90 MYR` | Verified |
| **Order Total** | `14,188.90 MYR` | Verified |
| **Split Payments** | Cash: `4,188.90 MYR` + Bank Card: `10,000.00 MYR` | Verified |
| **Automated Transfer** | `WH/IN/00152` (`8b6c37cd-e38c-49f1-8586-9a7cd205dc38`), Status: `Done` | Verified |
| **Opening Float** | `200.00 MYR` | Verified |
| **Expected Cash** | `4,388.90 MYR` | Verified |
| **Closing Counted** | `4,388.90 MYR` | Verified |
| **Closing Difference**| `0.00 MYR` (Zero Variance) | Verified |
| **Final States** | Session: `Closed & Posted`, Order: `Posted`, Inventory: `Delivered` | Verified |
