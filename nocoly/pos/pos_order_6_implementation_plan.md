# Phase 5 POS: Order 6 Implementation Plan
## (Pack Operation Lots and Inventory Bridge)

## 1. Goal Description
Build Order 6 of the Point of Sale module in the master CRM application (`appId: 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`), strictly conforming to Odoo 20.0 Community reference semantics and the settled design decisions from `/grill-me`.

The exit condition defined in [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md) is:
> **The Inventory owner agrees the interface; stock posting, refund reversal, idempotency, and failure recovery pass acceptance.**

---

## 2. Settled Architecture & Scope Decisions

1. **Worksheet Placement & Organization**:
   - Create `Pack Operation Lots` (`pos_pack_lots`, Odoo `pos.pack.operation.lot`):
     - Section: **Point of Sales (POS)** (`6ac31024a140e4f2c6a1d5a1`), in subgroup **Operations** (`6ad9b0ee2271f4723cb3b904`).
     - Display Type: `displayType: 2` (hidden from sidebar; inline subtable inside `POS Order Lines`).
   - Bidirectional 1:N Relation between `POS Order Lines` (Parent line) and `Pack Operation Lots` (Child lots/serials).
   - Direct unidirectional link from `Pack Operation Lots` to `Lots & Serial Numbers` (`6ac3227691143e1169ecc09f`) and `Product Variants` (`6aa90c161204328eb1af1b82`).

2. **Worksheet Extensions**:
   - **`POS Configs` (`6ad9aab28b55cec05721f228`)**:
     - `biz_cfg_picking_type_id`: Relation to `Operation Types` (`6ac3228791143e1169ecc0aa`, e.g., POS Deliveries / Deliveries).
   - **`POS Orders` (`6ad9d4a58b55cec05721fde6`)**:
     - `biz_ord_picking_id`: Relation to `Transfer` (`6ac303825e337edf2bf1b7b4`).
     - `biz_ord_inv_status`: Dropdown with options:
       - `Not Applicable` (Services, non-stock)
       - `To Deliver` (Pending inventory dispatch)
       - `Delivered` (Delivery transfer created and committed)
       - `Failed` (Error during dispatch)
     - `biz_ord_inv_error`: Text field for error diagnostics.
   - **`POS Order Lines` (`6ad9d4bfcf181d9d8633a2aa`)**:
     - `biz_ord_line_pack_lot_ids`: Reverse subtable relation to `Pack Operation Lots`.
     - `biz_ord_line_has_lots`: Boolean indicator if lots are assigned.

3. **Inventory Bridge Posting Logic & Idempotency**:
   - **Trigger**: Real-time per-order posting when the cashier clicks "Validate Order" or "Deliver Order".
   - **Idempotency Protection**:
     - `origin` on `Transfer` is set to the POS Order Reference (e.g. `POS/2026/10/00004`).
     - `x_posting_key` on `Transfer` is stamped as `POS-DELIVERY-{POS_ORDER_ROW_ID}`.
     - The workflow checks if `biz_ord_picking_id` is already populated or if a Transfer with matching `x_posting_key` exists. If so, duplicate creation is skipped.
   - **Data Propagation to Inventory**:
     - Creates a `Transfer` (`stock.picking`) with:
       - `partner_id` = Customer from POS Order
       - `picking_type_id` = Operation Type from POS Config
       - `origin` = POS Order Reference
       - `x_posting_key` = `POS-DELIVERY-{id}`
       - `state` = `Done` (immediate POS counter fulfillment)
     - Creates `Stock Moves` (`stock.move`) and `Stock Move Lines` (`stock.move.line`) for each order line:
       - `product_id` = Order Line Product
       - `quantity` = Order Line Quantity
       - `lot_id` / `lot_name` = From linked `Pack Operation Lots`
       - `location_id` = Source Location (e.g. WH/Stock)
       - `location_dest_id` = Customer Location (Partner Locations/Customers)
       - Commit flags set so `Stock Balances` (`stock.quant`) update immediately.

4. **Refund & Reversal Behavior**:
   - When a refund/return POS order is processed (or negative quantity order line):
     - Generates an incoming Return `Transfer` (`stock.picking`).
     - Links `return_id` to the original sales `Transfer`.
     - Reverses stock moves and reinstates lot availability in `Stock Balances`.

---

## 3. Data Model & Field Specifications

### 3.1 `Pack Operation Lots` (`pos_pack_lots`, Odoo `pos.pack.operation.lot`)
- **Lot / Serial Identifier**: `biz_pol_lot_name` (Text, Required, Title, e.g. "SN-2026-X891")
- **POS Order Line**: `biz_pol_line_id` (Relation to `POS Order Lines`, Required, Parent Subtable)
- **POS Order**: `biz_pol_order_id` (Relation to `POS Orders`, Single)
- **Product Variant**: `biz_pol_product_id` (Relation to `Product Variants`, Single, Unidirectional)
- **Lot / Serial Master**: `biz_pol_lot_id` (Relation to `Lots & Serial Numbers` `6ac3227691143e1169ecc09f`, Single, Unidirectional)
- **Quantity**: `biz_pol_qty` (Number, default 1)

### 3.2 `POS Configs` Extensions (`6ad9aab28b55cec05721f228`)
- **Operation Type**: `biz_cfg_picking_type_id` (Relation to `Operation Types` `6ac3228791143e1169ecc0aa`, Single, Unidirectional)

### 3.3 `POS Orders` Extensions (`6ad9d4a58b55cec05721fde6`)
- **Delivery Transfer**: `biz_ord_picking_id` (Relation to `Transfer` `6ac303825e337edf2bf1b7b4`, Single, Unidirectional)
- **Inventory Status**: `biz_ord_inv_status` (Dropdown: `Not Applicable`, `To Deliver`, `Delivered`, `Failed`)
- **Inventory Error**: `biz_ord_inv_error` (Text, multiline)

---

## 4. Execution Plan (Step-by-Step via NOCOLY_MCP)

1. **Step 1: Create `Pack Operation Lots` Worksheet**:
   - Call `create_worksheet` under section `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`).
   - Set alias `pos_pack_lots`, name `Pack Operation Lots`.
   - Organize under subgroup **Operations** (`6ad9b0ee2271f4723cb3b904`), set `displayType: 2` (hidden from sidebar).

2. **Step 2: Add Relations & Fields**:
   - On `Pack Operation Lots`:
     - Add `biz_pol_lot_name` (Text, isTitle).
     - Add `biz_pol_line_id` (Bidirectional Relation to `POS Order Lines` `6ad9d4bfcf181d9d8633a2aa`).
     - Add `biz_pol_order_id` (Relation to `POS Orders` `6ad9d4a58b55cec05721fde6`).
     - Add `biz_pol_product_id` (Relation to `Product Variants` `6aa90c161204328eb1af1b82`).
     - Add `biz_pol_lot_id` (Relation to `Lots & Serial Numbers` `6ac3227691143e1169ecc09f`).
     - Add `biz_pol_qty` (Number).
   - On `POS Configs`:
     - Add `biz_cfg_picking_type_id` (Relation to `Operation Types` `6ac3228791143e1169ecc0aa`).
   - On `POS Orders`:
     - Add `biz_ord_picking_id` (Relation to `Transfer` `6ac303825e337edf2bf1b7b4`).
     - Add `biz_ord_inv_status` (Dropdown: `Not Applicable`, `To Deliver`, `Delivered`, `Failed`).
     - Add `biz_ord_inv_error` (Text).

3. **Step 3: Configure Default POS Operation Type**:
   - Link existing POS Configs (`Main Shop Terminal`, etc.) to a standard Delivery Operation Type.

4. **Step 4: Build Inventory Bridge Logic & Custom Action**:
   - Implement custom action / workflow "Deliver & Post Inventory" (`biz_ord_action_post_inventory`) on `POS Orders`.
   - Validates idempotent execution key (`POS-DELIVERY-{id}`).
   - Automatically generates the `Transfer`, `Stock Moves`, and `Stock Move Lines` with pack lot details.
   - Updates `Stock Balances` so on-hand stock and lots reflect the deduction.

5. **Step 5: End-to-End Testing & Verification**:
   - Test Case 1: Standard Sale (Non-lot Product) -> Verified Delivery Transfer and on-hand stock deduction.
   - Test Case 2: Lot/Serial Sale with `Pack Operation Lots` -> Verified Move Line lot assignment and lot stock deduction.
   - Test Case 3: Idempotency Retry -> Verified zero duplicate transfer or double stock deduction.
   - Test Case 4: Refund Reversal -> Verified incoming return transfer and stock reinstatement.

6. **Step 6: Documentation & Guide**:
   - Produce `POS_ORDER_6_USER_GUIDE.md` and update `CONTEXT.md`.
