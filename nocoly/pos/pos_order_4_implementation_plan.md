# Phase 5 POS: Order 4 Implementation Plan
## (POS Categories, Coins & Bills, POS Notes, POS Presets, POS Printers)

## 1. Goal Description
Build Order 4 of the Point of Sale module in the master CRM application (`appId: 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`), strictly conforming to Odoo 20.0 Community reference semantics and the settled design decisions from `/grill-me`.

The exit condition defined in [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md) is:
> **Each worksheet has its Odoo 20 purpose, required relationships, and verified saved values; confirm the meaning of Bills against the Odoo model pos.bill before modeling it.**

---

## 2. Settled Architecture & Scope Decisions

1. **Worksheet Placement & Organization**:
   - All 5 worksheets reside in the **Configuration** subgroup (`6ad986651e6033f9cbeec06c`) under the main **Point of Sales (POS)** section (`6ac31024a140e4f2c6a1d5a1`).
   - Worksheets:
     1. `POS Categories` (`pos_categories` / `pos.category`): Product categorization for POS catalog browsing and kitchen routing.
     2. `Coins & Bills` (`pos_bills` / `pos.bill`): Currency denominations for cashier cash drawer opening/closing reconciliation. (Explicitly disambiguated from invoices/customer bills).
     3. `POS Notes` (`pos_notes` / `pos.note`): Predefined cashier order/line preparation notes (e.g. "Less Sugar", "Takeaway").
     4. `POS Presets` (`pos_presets` / `pos.preset`): Order mode presets (Dine-in, Takeaway, Return Mode) with service fee and timing/slot configuration.
     5. `POS Printers` (`pos_printers` / `pos.printer`): Hardware preparation/receipt printer setup with category routing and network specs.

2. **Relationship Coupling Strategy**:
   - **Zero Schema Mutation on Core Tables**: No changes or reverse fields injected into core tables (`Products`, `Product Variants`, `Contacts`, `Taxes`, `Companies`).
   - Clean connections between POS configuration entities:
     - `POS Categories`: Self-lookup (`parent_id` for hierarchical categories).
     - `Coins & Bills`: Unidirectional relation to `POS Configs` (`pos_config_ids`).
     - `POS Notes`: Unidirectional relation to `POS Configs` (`pos_config_ids`).
     - `POS Presets`: Unidirectional relation to `POS Configs` (`pos_config_ids`) and `Product Variants` (`service_fee_product_id`). Relation on `POS Orders` (`preset_id`).
     - `POS Printers`: Unidirectional relations to `POS Categories` (`product_categories_ids`) and `POS Configs` (`pos_config_ids`).

3. **Verification & Exit Criteria**:
   - Schema readback verification via `get_worksheet_structure`.
   - Seed realistic SAMPLE records for all 5 worksheets to prove end-to-end data integrity and validation constraints.

---

## 3. Data Model & Field Specifications

### 3.1 `POS Categories` (`pos_categories`)
- **Name**: `Category Name` (Text, Required, Title)
- **Parent Category**: `parent_id` (Relation to `POS Categories`, Unidirectional self-relation)
- **Sequence**: `sequence` (Number, default 1)
- **Color**: `color` (Single select / color tag)
- **Availability After**: `hour_after` (Number, 0.0 - 24.0, default 0.0)
- **Availability Until**: `hour_until` (Number, 0.0 - 24.0, default 24.0)
- **Active**: `active` (Switch, default True)
- **Linked Terminals**: `pos_config_ids` (Relation to `POS Configs`, Multiple)

### 3.2 `Coins & Bills` (`pos_bills`)
- **Denomination Name**: `Name` (Text, Required, Title, e.g. "RM 100", "RM 50", "RM 10", "50 sen")
- **Value**: `value` (Number, Decimal 2 places, Required, Constraint > 0)
- **Linked Terminals**: `pos_config_ids` (Relation to `POS Configs`, Multiple)

### 3.3 `POS Notes` (`pos_notes`)
- **Note Text**: `Name` (Text, Required, Title, e.g. "Less Sugar / No Ice", "Takeaway", "Rush Order")
- **Sequence**: `sequence` (Number, default 1)
- **Color**: `color` (Single select / color tag)
- **Linked Terminals**: `pos_config_ids` (Relation to `POS Configs`, Multiple)

### 3.4 `POS Presets` (`pos_presets`)
- **Preset Label**: `Name` (Text, Required, Title, e.g. "Dine-in", "Takeaway", "Return Mode")
- **Return Mode**: `is_return` (Switch, default False)
- **Identification Rule**: `identification` (Single select: `Not required`, `Customer Name`, `Customer Address`)
- **Has Service Fee**: `service_fee` (Switch, default False)
- **Service Fee Type**: `service_fee_type` (Single select: `Percentage (%)`, `Fixed Amount ($)`)
- **Service Fee Amount**: `service_fee_amount` (Number, Decimal 2 places)
- **Service Fee Product**: `service_fee_product_id` (Relation to `Product Variants`, Unidirectional)
- **Manage Orders by Time**: `use_timing` (Switch, default False)
- **Capacity Slots**: `slots_per_interval` (Number, default 5)
- **Interval Time (Minutes)**: `interval_time` (Number, default 20)
- **Linked Terminals**: `pos_config_ids` (Relation to `POS Configs`, Multiple)

### 3.5 `POS Printers` (`pos_printers`)
- **Printer Name**: `Name` (Text, Required, Title, e.g. "Kitchen Prep Printer", "Bar Printer", "Front Desk Receipt")
- **Printer Use**: `use_type` (Single select: `Preparation`, `Receipt`)
- **Printer Type**: `printer_type` (Single select: `ePoS (Epson ePoS)`)
- **Paper Size**: `paper_size` (Single select: `Standard 80mm`, `Standard 58mm`, `Zebra Label`)
- **Printer IP / Host**: `printer_ip` (Text, e.g. "192.168.1.200")
- **Link Cashdrawer**: `use_cashdrawer` (Switch, default False)
- **Connection Timeout (ms)**: `timeout` (Number, default 15000)
- **Printed Categories**: `product_categories_ids` (Relation to `POS Categories`, Multiple)
- **Linked Terminals**: `pos_config_ids` (Relation to `POS Configs`, Multiple)

---

## 4. Execution Steps (via NOCOLY_MCP)

1. **Step 1: Create Worksheets**:
   - Create `POS Categories` in section `6ac31024a140e4f2c6a1d5a1`.
   - Create `Coins & Bills` in section `6ac31024a140e4f2c6a1d5a1`.
   - Create `POS Notes` in section `6ac31024a140e4f2c6a1d5a1`.
   - Create `POS Presets` in section `6ac31024a140e4f2c6a1d5a1`.
   - Create `POS Printers` in section `6ac31024a140e4f2c6a1d5a1`.

2. **Step 2: Subgroup & Navigation Organization**:
   - Move all 5 new worksheets into the `Configuration` subgroup (`6ad986651e6033f9cbeec06c`).
   - Order them logically using `sort_app_items`.

3. **Step 3: Define Schema & Relationships**:
   - Update each worksheet with business fields, options, and unidirectional relations.
   - Link `POS Categories` self-parent relation.
   - Link `POS Printers` to `POS Categories` and `POS Configs`.
   - Link `POS Presets` to `POS Configs` and add preset relation to `POS Orders`.

4. **Step 4: Seed Realistic Sample Records**:
   - Seed `POS Categories`: "Food" (Parent), "Beverages" (Parent), "Bakery" (Child of Food).
   - Seed `Coins & Bills`: Standard denominations RM 100, RM 50, RM 20, RM 10, RM 5, RM 1, RM 0.50.
   - Seed `POS Notes`: "Less Sugar / No Ice", "Takeaway / Packed", "Rush Order".
   - Seed `POS Presets`: "Dine-in" (with 10% Service Fee), "Takeaway" (0% Service Fee).
   - Seed `POS Printers`: "Kitchen Prep Printer" (Preparation, 80mm, linked to Food), "Front Receipt Printer" (Receipt, 80mm, cashdrawer enabled).

5. **Step 5: Verification & Acceptance Readback**:
   - Read back schemas and records via MCP to verify integrity.
   - Update `CONTEXT.md` with live IDs and exit check results.
