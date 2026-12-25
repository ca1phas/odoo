# Phase 5 POS: Order 5 Implementation Plan
## (Product Combos → Combo Items & POS Order Lines Integration)

## 1. Goal Description
Build Order 5 of the Point of Sale module in the master CRM application (`appId: 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`), strictly conforming to Odoo 20.0 Community reference semantics and the settled design decisions from `/grill-me`.

The exit condition defined in [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md) is:
> **A sample combo has valid choices and items and is represented in an order as agreed with Odoo 20.**

---

## 2. Settled Architecture & Scope Decisions

1. **Worksheet Placement & Organization**:
   - Both worksheets reside under section **Point of Sales (POS)** (`6ac31024a140e4f2c6a1d5a1`), in subgroup **Configuration** (`6ad986651e6033f9cbeec06c`):
     1. `Product Combos` (`pos_combos`, Odoo `product.combo` / `pos.combo`): Displayed in the navigation sidebar (`displayType: 1`).
     2. `Combo Items` (`pos_combo_items`, Odoo `product.combo.item`): Hidden from the navigation sidebar (`displayType: 2`), embedded as an inline subtable inside `Product Combos`.

2. **Relationship Coupling Strategy**:
   - **Zero Schema Mutation on Core Tables**: All connections to existing core tables (`Product Variants` `6aa90c161204328eb1af1b82`, `Products`, `Taxes`, `Companies`) are strictly unidirectional. No reverse fields injected into core tables.
   - **Bidirectional 1:N Relation**: Between `Product Combos` (Parent slot) and `Combo Items` (Child options).
   - **POS Order Lines Integration**:
     - `biz_ord_line_combo_parent`: Self-relation to `POS Order Lines` (Many-to-One, identifies the parent combo line).
     - `biz_ord_line_combo_item`: Relation to `Combo Items` (Unidirectional, tracks the specific combo item selected).
     - `biz_ord_line_is_combo_parent`: Boolean switch indicating whether the line is a combo parent.

3. **Pricing & Rollup Logic**:
   - **Parent Line**: Represents the overall combo meal product (e.g. "Burger Delight Combo") with its base price (e.g. RM 18.00).
   - **Child Lines**: Represent individual customer choices (e.g. "Double Beef Burger", "Soft Drink").
     - Unit Price = `extra_price` surcharge from `Combo Items` (RM 0.00 if included in base combo, or surcharge amount like RM 3.00 for upgrades).
   - **Order Rollups**: The existing automated formulas on `POS Order Lines` (`Subtotal`, `Tax`, `Total`) and rollups on `POS Orders` (`Untaxed Amount`, `Taxes`, `Total`, `Amount Paid`, `Balance Due`) aggregate all lines cleanly without altering core calculation engines.

---

## 3. Data Model & Field Specifications

### 3.1 `Product Combos` (`pos_combos`)
- **Choice Slot Name**: `biz_combo_name` (Text, Required, Title, e.g. "Main Dish Choice", "Beverage Choice", "Side Choice")
- **Sequence**: `biz_combo_seq` (Number, default 10)
- **Free Quantity**: `biz_combo_qty_free` (Number, default 1, number of free selections included in combo)
- **Maximum Quantity**: `biz_combo_qty_max` (Number, default 1, maximum selections allowed)
- **Is Upsell**: `biz_combo_is_upsell` (Switch, default False; if True, qty_free = 0)
- **Base Price**: `biz_combo_base_price` (Number, Decimal 2 places, minimum floor price)
- **Applicable Combo Products**: `biz_combo_products` (Relation to `Product Variants`, Multiple, Unidirectional)
- **Combo Items**: `biz_combo_items` (Relation to `Combo Items`, Bidirectional Subtable)

### 3.2 `Combo Items` (`pos_combo_items`)
- **Option Name**: `biz_item_name` (Text, Required, Title, e.g. "Cheeseburger", "Double Beef Burger (+RM 3.00)", "Soft Drink")
- **Combo Slot**: `biz_item_combo_id` (Relation to `Product Combos`, Required, Bidirectional Parent)
- **Product Variant**: `biz_item_product_id` (Relation to `Product Variants`, Required, Single, Unidirectional)
- **Extra Surcharge**: `biz_item_extra_price` (Number, Decimal 2 places, default 0.00)
- **Original Variant Price**: `biz_item_lst_price` (Number, Decimal 2 places, lookup/reference)

### 3.3 `POS Order Lines` Extensions (`6ad9d4bfcf181d9d8633a2aa`)
- **Combo Parent Line**: `biz_ord_line_combo_parent` (Relation to `POS Order Lines`, Single, Unidirectional self-relation)
- **Selected Combo Item**: `biz_ord_line_combo_item` (Relation to `Combo Items`, Single, Unidirectional)
- **Is Combo Parent**: `biz_ord_line_is_combo_parent` (Switch, default False)

---

## 4. Execution Steps (via NOCOLY_MCP)

1. **Step 1: Create Worksheets**:
   - Create `Product Combos` in section `6ac31024a140e4f2c6a1d5a1`.
   - Create `Combo Items` in section `6ac31024a140e4f2c6a1d5a1`.

2. **Step 2: Subgroup & Navigation Organization**:
   - Move `Product Combos` and `Combo Items` into subgroup **Configuration** (`6ad986651e6033f9cbeec06c`).
   - Configure display type: `Product Combos` = 1 (sidebar), `Combo Items` = 2 (hidden subtable).
   - Reorder items in Configuration via `sort_app_items`.

3. **Step 3: Define Schema & Relationships**:
   - Add business fields to `Product Combos`.
   - Add business fields to `Combo Items` and link bidirectional 1:N with `Product Combos`.
   - Link `Combo Items` to `Product Variants`.
   - Extend `POS Order Lines` with `biz_ord_line_combo_parent`, `biz_ord_line_combo_item`, and `biz_ord_line_is_combo_parent`.

4. **Step 4: Seed Realistic Sample Records**:
   - Seed `Product Combos`:
     - "Main Dish Choice" (Free: 1, Max: 1)
     - "Beverage Choice" (Free: 1, Max: 1)
   - Seed `Combo Items`:
     - Main Dish: "Cheeseburger" (Extra: RM 0.00), "Double Beef Burger" (Extra: RM 3.00)
     - Beverage: "Soft Drink" (Extra: RM 0.00), "Iced Latte" (Extra: RM 2.00)
   - Seed Sample Combo Order:
     - Order `POS/2026/10/00003`
     - Parent Line: "Burger Delight Combo" (Qty: 1, Price Unit: RM 18.00)
     - Child Line 1: "Double Beef Burger" (Qty: 1, Price Unit: RM 3.00) linked to parent
     - Child Line 2: "Soft Drink" (Qty: 1, Price Unit: RM 0.00) linked to parent
     - Total = RM 21.00 + tax.

5. **Step 5: Verification & Acceptance Readback**:
   - Read back schemas and records via MCP to verify integrity.
   - Update `CONTEXT.md` with live IDs and exit check results.
   - Create `POS_ORDER_5_USER_GUIDE.md` and `POS_ORDER_5_WALKTHROUGH.md`.
