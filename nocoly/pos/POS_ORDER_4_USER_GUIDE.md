# Phase 5 POS: Order 4 Comprehensive User Guide & Operating Manual
## (POS Categories, Coins & Bills, POS Notes, POS Presets, POS Printers)

**Target Application**: CRM Master App (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`)  
**Main Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)  
**Target Subgroup**: `Configuration` (`6ad986651e6033f9cbeec06c`)  
**Reference Benchmark**: Odoo 20.0 Community Point of Sale Back-Office Architecture  

---

## 1. Executive Summary & Purpose

Phase 5 POS **Order 4** establishes the **back-office operational catalog, device routing, and shift-control master data** for the Point of Sale module. 

While **Orders 1, 2, and 3** established the core financial and transaction foundation (Payment Methods ➔ Terminals ➔ Sessions ➔ Orders ➔ Order Lines ➔ Payments ➔ Closing & Reconciliation), **Order 4** enables day-to-day front-of-house operations:

1. **POS Categories** (`pos_categories`): Organizes catalog items into browsable hierarchical menus with time-of-day availability windows.
2. **Coins & Bills** (`pos_bills`): Defines physical cash denominations (bills and coins) to streamline cashier cash counting during opening and closing shifts.
3. **POS Notes** (`pos_notes`): Standardizes fast-tap kitchen and preparation notes (e.g. *"Less Sugar"*, *"Takeaway"*, *"Rush"*).
4. **POS Presets** (`pos_presets`): Encapsulates service scenarios (e.g. *Dine-in* with automatic 10% service fee vs. *Takeaway* vs. *Return Mode*) with capacity slot control.
5. **POS Printers** (`pos_printers`): Manages network ticket routing (e.g. kitchen preparation printers by category vs. front-desk receipt printers with cash drawer kickout).

```mermaid
flowchart TD
    subgraph Catalog ["1. Catalog & Availability"]
        CAT["POS Categories\n(Food, Beverages, Bakery)"] --> PROD["Products / Menu Items"]
        CAT -- "Time Windows" --> HOURS["Availability Hours\n(e.g., 06:00 - 23:00)"]
    end

    subgraph Service ["2. Order Scenarios & Presets"]
        PRE["POS Presets\n(Dine-in / Takeaway / Return)"] --> ORD["POS Orders"]
        PRE -- "Automatic Surcharge" --> FEE["Service Fee (+10%)"]
        PRE -- "Throttle Kitchen" --> SLOTS["Timing & Capacity Slots"]
        NOTE["POS Notes\n(No Sugar, Rush, Allergies)"] --> ORD
    end

    subgraph Hardware ["3. Device & Hardware Routing"]
        ORD --> ROUTER{"Order Router"}
        ROUTER -- "Food Items" --> KP["Kitchen Prep Printer\n(80mm ePoS / 192.168.1.201)"]
        ROUTER -- "Payment Validated" --> RP["Receipt Printer\n(80mm / 192.168.1.200)"]
        RP --> DRAWER["Kick Open Cash Drawer"]
    end

    subgraph CashControl ["4. Shift Cash Reconciliation"]
        BILLS["Coins & Bills\n(RM100, RM50, RM10, 50 sen...)"] --> SESS["Sessions\n(Opening & Closing Cash Count)"]
    end
```

---

## 2. Navigation Structure in Nocoly CRM

In the left navigation sidebar of the **CRM** master application, expand **Point of Sales (POS)**:

```
📁 Point of Sales (POS) (6ac31024a140e4f2c6a1d5a1)
│
├── 📁 Operations (6ad9b0ee2271f4723cb3b904)
│   ├── 📄 Sessions (6ad9aacbcf181d9d863397cc)            <-- Shifts & Cash Reconciliation
│   ├── 📄 POS Orders (6ad9d4a58b55cec05721fde6)          <-- Sales Orders (Preset integrated)
│   ├── 📄 POS Payments (6ad9d4d8fe0c0b51fb8e347c)        <-- Payment Tenders
│   └── 📄 POS Order Lines (6ad9d4bfcf181d9d8633a2aa)     <-- Line items (Embedded subtable)
│
└── 📁 Configuration (6ad986651e6033f9cbeec06c)          <-- ORDER 4 WORKSPACE
    ├── 📄 POS Configs (6ad9aab28b55cec05721f228)         <-- Terminal Settings
    ├── 📄 POS Payment Methods (6ad9aa9f021d1ae0606ccf5b)  <-- Cash / Bank setup
    ├── 📄 POS Categories (6adaee1d021d1ae0606cf5d1)       <-- [NEW] Hierarchical menu categories
    ├── 📄 Coins & Bills (6adaee298b55cec057221cf9)        <-- [NEW] Cash drawer denominations
    ├── 📄 POS Notes (6adaee36cf693fce891ad85d)            <-- [NEW] Preparation notes
    ├── 📄 POS Presets (6adaee45cf181d9d8633c39c)          <-- [NEW] Dine-in / Takeaway / Returns
    └── 📄 POS Printers (6adaee54fe0c0b51fb8e5479)         <-- [NEW] Kitchen & Receipt printers
```

---

## 3. Detailed Component Guides & Field Specifications

### 3.1 POS Categories (`pos_categories`)
*Odoo Reference: `pos.category`*

Categories organize products on cashier screens and allow targeted kitchen ticket printing.

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Category Name** | `biz_pos_cat_name` | Text (Title) | Display name of the category (e.g. *Food*, *Beverages*, *Bakery & Desserts*). **Required**. |
| **Parent Category** | `biz_pos_cat_parent` | Relation (Self) | If this is a subcategory, select its parent (e.g. *Bakery & Desserts* ➔ *Food*). |
| **Child Categories** | `biz_pos_cat_children` | Relation (Reverse) | Subcategories automatically linked to this parent category. |
| **Sequence** | `biz_pos_cat_sequence` | Number | Sorting order on the POS register menu (lowest number displays first). |
| **Active** | `biz_pos_cat_active` | Checkbox | Toggle whether products under this category are visible in POS. Default: `Checked`. |
| **Availability After** | `biz_pos_cat_hour_after` | Number (2 dec) | Earliest hour the category is available (e.g. `6.00` = 06:00 AM, `11.50` = 11:30 AM). |
| **Availability Until** | `biz_pos_cat_hour_until` | Number (2 dec) | Latest hour the category is available (e.g. `23.00` = 11:00 PM, `10.50` = 10:30 AM for Breakfast). |
| **Linked Terminals** | `biz_pos_cat_configs` | Relation (`pos_configs`) | Terminals where this category is offered. If left empty, available on all terminals. |

> [!TIP]
> **Menu Scheduling**: Use `Availability After` and `Availability Until` to automate meal period switching. For example, set Breakfast category to `6.00`–`11.00`, and Lunch/Dinner to `11.00`–`22.00`.

---

### 3.2 Coins & Bills (`pos_bills`)
*Odoo Reference: `pos.bill`*

> [!IMPORTANT]
> **Disambiguation Notice**: In Odoo Point of Sale, `pos.bill` does **not** mean a customer invoice or utility bill! It represents physical currency denominations used by cashiers to count the cash drawer float at shift start and end.

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Denomination Name** | `biz_bill_name` | Text (Title) | Label of the bill or coin (e.g. `RM 100`, `RM 50`, `RM 10`, `50 sen`, `10 sen`). **Required**. |
| **Denomination Value** | `biz_bill_value` | Currency (MYR) | Monetary value of the denomination (e.g. `100.00`, `50.00`, `0.50`, `0.10`). Must be `> 0`. **Required**. |
| **Linked Terminals** | `biz_bill_configs` | Relation (`pos_configs`) | Specific registers that accept/hold this denomination. Leave empty for all registers. |

#### Pre-Configured Malaysian Ringgit (MYR) Denominations:
The system comes pre-loaded with all official Bank Negara Malaysia currency denominations:
- **Banknotes**: RM 100, RM 50, RM 20, RM 10, RM 5, RM 1
- **Coins**: 50 sen (0.50), 20 sen (0.20), 10 sen (0.10)

---

### 3.3 POS Notes (`pos_notes`)
*Odoo Reference: `pos.note`*

Provides pre-defined quick-tap preparation notes that cashiers can append to an order or order line without manual typing.

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Note Text** | `biz_note_name` | Text (Title) | Exact note wording printed on kitchen tickets (e.g. *Less Sugar / No Ice*, *Takeaway / Packed*). **Required & Unique**. |
| **Sequence** | `biz_note_sequence` | Number | Display order on the cashier screen keypad. |
| **Color Tag** | `biz_note_color` | SingleSelect | Visual badge color on kitchen display/terminal: `Default` (Blue), `Special` (Green), `Warning` (Yellow), `Urgent` (Red). |
| **Linked Terminals** | `biz_note_configs` | Relation (`pos_configs`) | Specific registers where this note applies. Leave empty for universal availability. |

#### Pre-Configured Notes:
1. `Less Sugar / No Ice` (Sequence: 1, Color: **Default**) — Drink customization
2. `Takeaway / Packed` (Sequence: 2, Color: **Special**) — Packaging instruction
3. `Rush Order` (Sequence: 3, Color: **Urgent**) — High-priority order flag
4. `Allergy Alert: Nuts/Dairy` (Sequence: 4, Color: **Warning**) — Kitchen food safety flag

---

### 3.4 POS Presets (`pos_presets`)
*Odoo Reference: `pos.preset`*

Presets allow the POS to dynamically change operational rules based on the order type (e.g. *Dine-in* vs. *Takeaway* vs. *Refund/Return*).

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Preset Label** | `biz_preset_name` | Text (Title) | Name of the preset (e.g. *Dine-in*, *Takeaway*, *Customer Return*). **Required**. |
| **Return Mode** | `biz_preset_is_return` | Checkbox | When active, all items added to the cart are marked as negative returns. |
| **Customer Identification** | `biz_preset_ident` | SingleSelect | Options: `Not required`, `Customer Name`, `Customer Address`. Sets whether customer info must be captured. |
| **Apply Service Fee** | `biz_preset_service_fee` | Checkbox | Toggle automatic service fee calculation on this preset. |
| **Service Fee Type** | `biz_preset_fee_type` | SingleSelect | Options: `Percentage (%)` or `Fixed Amount (MYR)`. |
| **Service Fee Amount** | `biz_preset_fee_amount` | Number (2 dec) | Value of the fee (e.g. `10.00` for 10% surcharge). |
| **Manage Orders by Time** | `biz_preset_use_timing` | Checkbox | Enables capacity slot management for kitchen workload throttling. |
| **Slots per Interval** | `biz_preset_slots` | Number | Maximum allowed orders per time window (e.g. 5 orders). |
| **Interval (Minutes)** | `biz_preset_interval` | Number | Duration of time slot window (e.g. 20 minutes). |
| **Linked Terminals** | `biz_preset_configs` | Relation (`pos_configs`) | Terminals enabled for this preset. |

#### Pre-Configured Presets:
- **Dine-in**: Customer Name required, **10% Service Fee** applied automatically.
- **Takeaway**: Customer identification not required, **0% Service Fee**.
- **Customer Return**: **Return Mode enabled**, Customer Name required.

---

### 3.5 POS Printers (`pos_printers`)
*Odoo Reference: `pos.printer`*

Manages physical or network receipt and kitchen preparation printers, controlling ticket routing and cash drawer ejection.

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Printer Name** | `biz_ptr_name` | Text (Title) | Descriptive name (e.g. *Kitchen Prep Printer*, *Front Desk Receipt Printer*). **Required**. |
| **Printer Use** | `biz_ptr_use_type` | SingleSelect | `Preparation (Kitchen/Bar)` ➔ Prints order prep tickets.<br>`Receipt` ➔ Prints customer tax receipts. |
| **Printer Type** | `biz_ptr_type` | SingleSelect | Hardware protocol: `ePoS (Epson)`. |
| **Paper Size** | `biz_ptr_paper_size` | SingleSelect | Paper roll width: `Standard 80mm`, `Standard 58mm`, `Zebra Label (>=2.75in)`. |
| **Printer IP / Domain** | `biz_ptr_ip` | Text | Local network IP address or domain (e.g. `192.168.1.200`, `192.168.1.201`). |
| **Link Cashdrawer** | `biz_ptr_use_cashdrawer` | Checkbox | Automatically trigger cash drawer kickout pulse on print (typically used for Receipt printers). |
| **Timeout (ms)** | `biz_ptr_timeout` | Number | Network connection timeout in milliseconds before alert (Default: `15000` = 15s). |
| **Printed Categories** | `biz_ptr_categories` | Relation (`pos_categories`) | Multi-select: which categories route to this preparation printer (e.g. *Food* and *Bakery* route to Kitchen, *Beverages* routes to Bar). |
| **Linked Terminals** | `biz_ptr_configs` | Relation (`pos_configs`) | Point of sale terminals linked to this physical printer. |

---

## 4. End-to-End Operational Walkthroughs

### Walkthrough 1: Creating a Hierarchical Menu Category
*Scenario: Setting up a new "Cold Beverages" subcategory under "Beverages" that is only available from 10:00 AM to 10:00 PM.*

1. Go to **Point of Sales (POS)** ➔ **Configuration** ➔ **POS Categories**.
2. Click **`+ Category`**.
3. Fill in the fields:
   - **Category Name**: `Cold Beverages`
   - **Parent Category**: Select `Beverages`
   - **Sequence**: `4`
   - **Active**: `Checked`
   - **Availability After (Hour)**: `10.00` (10:00 AM)
   - **Availability Until (Hour)**: `22.00` (10:00 PM)
4. Click **Save**.
5. **Verify**:
   - Open parent category `Beverages`: Notice `Cold Beverages` appears automatically under **Child Categories**.

---

### Walkthrough 2: Assigning a Preset to a Sales Order
*Scenario: A customer dines in at the restaurant. The order needs table tracking and a 10% service charge.*

1. Go to **Point of Sales (POS)** ➔ **Operations** ➔ **POS Orders**.
2. Click on an existing order (e.g. `POS/2026/10/00001`) or click **`+ Order`**.
3. In the form, locate the **POS Preset** field.
4. Select **`Dine-in`** (`4033bec0-8370-4a9d-80f3-4f826deee521`).
5. Save the order.
6. **Result**: The order is now linked to the *Dine-in* preset, indicating to the cashier and kitchen staff that dining service rules and service fees apply.

---

### Walkthrough 3: Configuring Kitchen vs. Bar Ticket Printing
*Scenario: Routing Food items to the Kitchen Printer and Beverage items to the Bar Printer.*

1. Go to **Point of Sales (POS)** ➔ **Configuration** ➔ **POS Printers**.
2. Open **Kitchen Prep Printer** (`030b6f83-2419-43f7-b1fd-d494666d6f6a`):
   - **Printer Use**: `Preparation (Kitchen/Bar)`
   - **Printed Product Categories**: Select `Food` and `Bakery & Desserts`.
   - **Link Cashdrawer**: `Unchecked` (Kitchen staff don't have a cash drawer).
   - Click **Save**.
3. Click **`+ Printer`** to create a Bar Printer:
   - **Printer Name**: `Bar Prep Printer`
   - **Printer Use**: `Preparation (Kitchen/Bar)`
   - **Printer Type**: `ePoS (Epson)`
   - **Paper Size**: `Standard 80mm`
   - **Printer IP**: `192.168.1.202`
   - **Printed Product Categories**: Select `Beverages`.
   - Click **Save**.
4. **Result**: When an order contains both a burger and an iced tea, the kitchen printer prints the burger ticket, while the bar printer simultaneously prints the drink ticket!

---

### Walkthrough 4: Cash Drawer Denomination Count at Shift Close
*Scenario: A cashier counts physical currency during shift closing reconciliation.*

1. In the cashier drawer, count the cash by denomination:
   - 5x RM 100 = RM 500
   - 10x RM 50 = RM 500
   - 20x RM 10 = RM 200
   - 20x 50 sen = RM 10
   - Total counted cash = **RM 1,210.00**.
2. Reference **Coins & Bills** (`pos_bills`) for standard values and register auditing.
3. Open **Sessions** ➔ Select the active shift ➔ Click **`Close & Reconcile`**.
4. Enter `1210.00` in **Closing Cash Counted**.
5. The system automatically computes the difference against expected sales and posts the shift!

---

## 5. Live Entity Directory & System IDs

For administrative references, workflows, and developer integrations:

| Component | Worksheet Name | Worksheet ID | Alias | Odoo 20 Model |
|---|---|---|---|---|
| **Categories** | `POS Categories` | `6adaee1d021d1ae0606cf5d1` | `pos_categories` | `pos.category` |
| **Denominations** | `Coins & Bills` | `6adaee298b55cec057221cf9` | `pos_bills` | `pos.bill` |
| **Order Notes** | `POS Notes` | `6adaee36cf693fce891ad85d` | `pos_notes` | `pos.note` |
| **Presets** | `POS Presets` | `6adaee45cf181d9d8633c39c` | `pos_presets` | `pos.preset` |
| **Printers** | `POS Printers` | `6adaee54fe0c0b51fb8e5479` | `pos_printers` | `pos.printer` |
| **Sales Orders** | `POS Orders` | `6ad9d4a58b55cec05721fde6` | `pos_orders` | `pos.order` |
| **Register Configs** | `POS Configs` | `6ad9aab28b55cec05721f228` | `pos_configs` | `pos.config` |
| **Cashier Shifts** | `Sessions` | `6ad9aacbcf181d9d863397cc` | `pos_sessions` | `pos.session` |

---

## 6. Frequently Asked Questions (FAQ) & Best Practices

**Q1: Can a category belong to more than one parent category?**  
*A*: No. Following standard Odoo tree semantics, a category has at most one direct `Parent Category` (`parent_id`), forming a clean hierarchy (e.g. *Food* ➔ *Bakery & Desserts*).

**Q2: What happens if a preparation printer has no categories selected?**  
*A*: In Odoo semantics, a preparation printer with no specific categories selected will print **all** products on the order ticket.

**Q3: Does changing the Service Fee on a Preset affect past orders?**  
*A*: No. Past posted orders have their totals and lines locked. Only newly calculated orders referencing the preset will reflect the updated rate.

**Q4: Can we add custom coin or bill denominations?**  
*A*: Yes. Simply go to **Coins & Bills** and click **`+ Denomination`**. Provide a name (e.g. `RM 200` or commemorative vouchers) and positive numeric value.
