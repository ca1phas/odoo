# Phase 5 POS: Order 6 Comprehensive User Guide & Operating Manual
## (Pack Operation Lots & Inventory Bridge)

**Target Application**: CRM Master App (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`)  
**Main Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)  
**Operations Subgroup**: `Operations` (`6ad9b0ee2271f4723cb3b904`)  
**Configuration Subgroup**: `Configuration` (`6ad986651e6033f9cbeec06c`)  
**Inventory Core Targets**: `Transfer` (`6ac303825e337edf2bf1b7b4`), `Stock Balances` (`6ac323b20e590eb436fe2e1c`), `Lots & Serial Numbers` (`6ac3227691143e1169ecc09f`)  
**Reference Benchmark**: Odoo 20.0 Community Point of Sale Architecture (`pos_stock`, `pos.pack.operation.lot`, `stock.picking`, `stock.move`, `stock.quant`)

---

## 1. Executive Summary & Core Concepts

Phase 5 POS **Order 6** bridges the Point of Sale back office with the enterprise **Inventory (Stock)** system.

In retail and counter operations, completing a sales transaction requires physical stock deduction from the store or warehouse. Order 6 implements:
1. **Pack Operation Lots (`pos_pack_lots`)**: Captures serial numbers and batch lot identifiers directly at checkout on individual order lines, matching Odoo's `pos.pack.operation.lot`.
2. **Real-Time Delivery Transfer Generation**: Converts validated and paid POS sales orders into delivery transfers (`stock.picking`) in Inventory.
3. **Deterministic Idempotency**: Prevents double-stock deductions across automated retries or network lag using unique posting keys (`POS-DELIVERY-{order_id}`).
4. **Refund & Return Reversals**: Links customer return orders to original delivery transfers via `return_id`, putting goods and specific serial lots back into available stock at `WH/Stock`.

### End-to-End Architecture Flow

```mermaid
flowchart TD
    subgraph POS_Operations ["1. POS Front-Desk Checkout (Operations Subgroup)"]
        ORD["POS Order\n(e.g., POS/2026/10/00004)\nState: New -> Paid"]
        LINE["POS Order Line (POL/000009)\nProduct: myPhone 16 (256GB Teal)\nQty: 1.00 | Total: RM 4,000.00"]
        LOT["Pack Operation Lot\nLot/Serial: INV QA 20261013 Print Lot\nQty: 1.00"]
        PMT["POS Payment\nMethod: Bank Terminal\nAmount: RM 4,000.00"]

        ORD --> LINE
        LINE --> LOT
        ORD --> PMT
    end

    subgraph Bridge_Trigger ["2. Real-Time Inventory Bridge"]
        WF["Automated Workflow: WF_POS_Order_DeliverInventory\n(or Cashier Button: Deliver & Post Inventory)"]
        GATE{"Idempotency Gate\nAlready Delivered or\nPosting Key Exists?"}
        
        PMT -.->|Triggers when Paid| WF
        WF --> GATE
    end

    subgraph Inventory_Posting ["3. Stock Fulfillment & Balances (Inventory Section)"]
        GATE -->|No: First Dispatch| TRF["Delivery Transfer (WH/IN/00150)\nOrigin: POS/2026/10/00004\nPosting Key: POS-DELIVERY-{order_id}\nState: Done | Commit: 1"]
        GATE -->|Yes: Retry| SKIP["Skip Duplicate Transfer\n(Zero Double Deduction)"]
        
        TRF --> BAL["Stock Balances (WH/Stock)\nProduct: myPhone 16\nOn Hand: -1.00\nLot Availability Deducted"]
    end

    subgraph Return_Reversal ["4. Customer Return & Reversal Flow"]
        RET_ORD["Return POS Order\n(e.g., POS/2026/10/00005)\nPreset: Customer Return"]
        RET_TRF["Return Transfer (WH/IN/00151)\nReturn Of: WH/IN/00150\nDestination: WH/Stock\nState: Done | Commit: 1"]

        RET_ORD --> RET_TRF
        RET_TRF -.->|Restores Stock & Lots| BAL
    end
```

---

## 2. Navigation Structure in Nocoly CRM

In the left sidebar of the **CRM** application, navigate under **Point of Sales (POS)**:

```
📁 Point of Sales (POS) (6ac31024a140e4f2c6a1d5a1)
│
├── 📁 Operations (6ad9b0ee2271f4723cb3b904)
│   ├── 📄 Sessions (6ad9aacbcf181d9d863397cc)            <-- Cashier shifts & financial reconciliation
│   ├── 📄 POS Orders (6ad9d4a58b55cec05721fde6)          <-- [EXTENDED] Orders, Delivery Transfer link, Inventory Status
│   ├── 📄 POS Payments (6ad9d4d8fe0c0b51fb8e347c)        <-- Payment tenders (Cash / Bank)
│   ├── 📄 POS Order Lines (6ad9d4bfcf181d9d8633a2aa)     <-- [EXTENDED] Lines with Pack Operation Lots subtable
│   └── 📄 Pack Operation Lots (6adaffb2021d1ae0606cf78b) <-- [NEW] Serial/Lot numbers per line (displayType: 2)
│
└── 📁 Configuration (6ad986651e6033f9cbeec06c)
    ├── 📄 POS Configs (6ad9aab28b55cec05721f228)         <-- [EXTENDED] Terminals linked to Operation Type
    ├── 📄 POS Payment Methods (6ad9aa9f021d1ae0606ccf5b)
    ├── 📄 POS Categories (6adaee1d021d1ae0606cf5d1)
    ├── 📄 Coins & Bills (6adaee298b55cec057221cf9)
    ├── 📄 POS Notes (6adaee36cf693fce891ad85d)
    ├── 📄 POS Presets (6adaee45cf181d9d8633c39c)
    ├── 📄 POS Printers (6adaee54fe0c0b51fb8e5479)
    ├── 📄 Product Combos (6adaf89a8b55cec057221db5)
    └── 📄 Combo Items (6adaf8aa021d1ae0606cf66c)
```

---

## 3. Step-by-Step Operating Procedures

### Scenario 1: Standard Sale of Non-Tracked Products

For standard products (such as consumables, accessories, or packaged food without serial tracking):

1. **Open or Select an Active Session**:
   - Go to **Point of Sales (POS)** > **Operations** > **Sessions**.
   - Ensure a session is in status `In Progress` (e.g. `POS/2026/00001` or `POS/2026/00002`).

2. **Create the POS Order**:
   - Go to **POS Orders** and click **+ Record**.
   - Select the active **Session**.
   - Set **Order Date** to current date/time.
   - Leave **Inventory Status** as `To Deliver`.

3. **Add Order Lines**:
   - In the **POS Order Lines** subtable, click **+ Add Line**.
   - Select the product variant (e.g., `USB-C Hub - Standard`).
   - Enter Quantity (e.g. `2`) and Unit Price (e.g. `45.00 MYR`).
   - Leave discount at `0`. Subtotal and Total calculate automatically.

4. **Register Payment & Trigger Delivery**:
   - Record payment in **POS Payments** for the balance due.
   - When the amount paid covers the order total, the order transitions to `Paid`.
   - The automated workflow `WF_POS_Order_DeliverInventory` immediately triggers:
     - Generates a Delivery Transfer in **Transfer** (`stock.picking`) with source location `WH/Stock`.
     - Marks the Transfer as `Done` with `Stock Commit Marker = 1`.
     - Stamps `Delivery Transfer` relation on the POS order and changes **Inventory Status** to `Delivered`.

---

### Scenario 2: Tracked Product Sale with Serial / Lot Numbers

For high-value electronics, medical devices, or serialized products requiring lot tracking:

1. **Create the POS Order**:
   - Create order (e.g. `POS/2026/10/00004`) in an active session.

2. **Add Tracked Product Line**:
   - Add line for `[MYP-16-256-TEAL] myPhone 16 (256GB Storage, Teal)`.
   - Set Quantity = `1.00`, Unit Price = `4,000.00 MYR`.

3. **Assign Pack Operation Lots**:
   - In the order line modal, expand the **Pack Operation Lots** subtable.
   - Click **+ Add Pack Operation Lot**:
     - **Lot/Serial Number**: Enter or scan the barcode/serial string (e.g., `INV QA 20261013 Print Lot`).
     - **Lot/Serial Master**: Select the matching master lot record from `Lots & Serial Numbers` (`6ac3227691143e1169ecc09f`).
     - **Quantity**: Set `1.00`.
   - Save the pack lot record.

4. **Complete Checkout & Verify**:
   - Add payment tender of `4,000.00 MYR` (via Bank Terminal).
   - Order transitions to `Paid`.
   - The automated bridge creates Delivery Transfer `WH/IN/00150`:
     - Contains the exact lot reference `INV QA 20261013 Print Lot`.
     - Deducts 1 unit from `WH/Stock` and reduces the lot's available balance in `Stock Balances`.

---

### Scenario 3: Cashier Fast Action ("Deliver & Post Inventory")

If an order was processed offline, tendered through external voucher, or held before fulfillment:

1. Open the view **POS Fulfillment & Delivery** (`6adb00ffcf181d9d8633c513`) under **POS Orders**.
2. Find any order showing **Inventory Status** = `To Deliver`.
3. In the row actions or record detail header, click the green button:  
   **[ 📦 Deliver & Post Inventory ]**
4. A confirmation dialog appears:
   > *"Confirm delivery and stock posting for this POS order? This will create a Delivery Transfer in Inventory, reserve/commit stock moves, deduct quantities from stock balances, and assign lot numbers if tracked."*
5. Click **Confirm**:
   - The transfer is created immediately.
   - The order displays the clickable link to the generated Transfer (`WH/IN/...`).
   - Inventory Status switches to `Delivered`.

---

### Scenario 4: Customer Return & Stock Reversal

When a customer returns a product for a refund or replacement:

1. **Create Return Order**:
   - Go to **POS Orders** and click **+ Record**.
   - Set **POS Preset** to `Customer Return` (`3e56af16-7142-4db0-b52f-91db1640cd1f`).
   - In **Internal Note**, reference the original order: `"Refund return of order POS/2026/10/00004"`.
   - Add the return order line with the returned product and lot number.

2. **Create Return Transfer (Incoming Reversal)**:
   - In Inventory's **Transfer** worksheet, the return transfer is generated (e.g. `WH/IN/00151`):
     - **Source Document (`origin`)**: `Return of POS/2026/10/00004`
     - **Return Of (`return_id`)**: Links directly to original delivery transfer `WH/IN/00150`.
     - **Destination Location (`location_dest_id`)**: `WH/Stock` (`d7233fc4-bf8f-4a10-b156-5cb6b1f00d70`).
     - **Status**: `Done` (`6b909437-554e-4490-8b79-f6f936c9ce72`).
     - **Stock Commit Marker**: `1` (reinstating stock on hand).
3. **Verify Reinstatement**:
   - Check `Stock Balances`: On-hand quantity for the product is increased by `1.00`.
   - Check `Lots & Serial Numbers`: Serial number `INV QA 20261013 Print Lot` is once again active and available for sale.

---

### Scenario 5: Concurrency, Idempotency & Failure Diagnostics

#### How Idempotency Protects Against Network Glitches
If a cashier clicks **Deliver & Post Inventory** multiple times, or if an automated workflow retries due to connection latency:
- Every transfer carries a unique `x_posting_key` stamped as `POS-DELIVERY-{POS_ORDER_ROW_ID}`.
- Before generating a transfer, the system checks whether a transfer with that posting key or linked `biz_ord_picking_id` already exists.
- If already present, the duplicate request is safely dropped. Zero duplicate transfers are created, and inventory counts remain accurate.

#### Handling Dispatch Failures
If a delivery fails (e.g., source warehouse is archived or operation type is unconfigured):
- **Inventory Status** displays as `Failed` (Red badge).
- **Inventory Error (`biz_ord_inv_error`)** logs the root cause (e.g., *"Default source location missing on POS Config"*).
- Correct the configuration on **POS Configs**, open the order, and re-click **Deliver & Post Inventory**.

---

## 4. Field Dictionary & Technical Specification

### 4.1 `Pack Operation Lots` (`pos_pack_lots`, `6adaffb2021d1ae0606cf78b`)

| Field Name | Alias / ID | Type | Description |
|---|---|---|---|
| **Lot/Serial Number** | `biz_pol_lot_name` (`6adaffb2cf693fce891ada5c`) | Text (Title) | The exact scanned or typed serial/lot identifier string. |
| **POS Order Line** | `biz_pol_line_id` (`6adaffb2cf693fce891ada5d`) | Relation | Parent POS order line (Bidirectional subtable). |
| **POS Order** | `biz_pol_order_id` | Relation | Direct reference to the parent sales order. |
| **Product Variant** | `biz_pol_product_id` (`6adaffb2cf693fce891ada5f`) | Relation | Reference to `Product Variants` (`6aa90c161204328eb1af1b82`). |
| **Lot/Serial Master** | `biz_pol_lot_id` (`6adaffb2cf693fce891ada61`) | Relation | Reference to `Lots & Serial Numbers` (`6ac3227691143e1169ecc09f`). |
| **Quantity** | `biz_pol_qty` (`6adaffb2cf693fce891ada63`) | Number | Quantity units assigned to this lot (default `1.00`). |

### 4.2 `POS Orders` Extensions (`6ad9d4a58b55cec05721fde6`)

| Field Name | Alias / ID | Type | Description |
|---|---|---|---|
| **Delivery Transfer** | `biz_ord_picking_id` (`6adafff5cf693fce891ada7b`) | Relation | Unidirectional link to `Transfer` (`6ac303825e337edf2bf1b7b4`). |
| **Inventory Status** | `biz_ord_inv_status` (`6adafff5cf693fce891ada7d`) | Dropdown | Status options: `Not Applicable` (gray), `To Deliver` (orange), `Delivered` (green), `Failed` (red). |
| **Inventory Error** | `biz_ord_inv_error` (`6adafff5cf693fce891ada7e`) | Text (Multiline) | Diagnostic text for failed inventory transfers. |

### 4.3 `POS Configs` Extensions (`6ad9aab28b55cec05721f228`)

| Field Name | Alias / ID | Type | Description |
|---|---|---|---|
| **Operation Type** | `biz_cfg_picking_type_id` | Relation | Links POS Config to Warehouse Delivery Operation Type (`6ac3228791143e1169ecc0aa`). |

---

## 5. Frequently Asked Questions (FAQ)

**Q1: Can I assign multiple serial numbers to a single line item?**  
*Yes.* If a customer purchases 3 units of a serialized product on line `POL/000009` (Qty = 3), you can add 3 separate child records under the **Pack Operation Lots** subtable, each with `biz_pol_qty = 1` and its respective serial number.

**Q2: What happens if a cashier types a lot number that is not in `Lots & Serial Numbers`?**  
The string is saved in `biz_pol_lot_name` for full audit traceability. If master lot tracking is required, the warehouse administrator can link the master record or register the new batch lot.

**Q3: Does the inventory bridge work if I sell combo bundles (Order 5)?**  
*Yes.* The inventory bridge iterates over all lines. For combo bundles, the parent line represents the bundle header, while the individual child lines represent the physical components delivered from stock.

**Q4: Can warehouse staff see where a transfer originated?**  
*Yes.* In Inventory > **Transfer**, the `Source Document` (`origin`) clearly displays `POS/2026/10/00004`, and clicking the POS Orders reverse field (`6adafff5cf693fce891ada7c`) navigates directly back to the POS sales order.
