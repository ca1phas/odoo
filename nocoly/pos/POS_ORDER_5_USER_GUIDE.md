# Phase 5 POS: Order 5 Comprehensive User Guide & Operating Manual
## (Product Combos, Customizable Options & Hierarchical Order Lines)

**Target Application**: CRM Master App (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`)  
**Main Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)  
**Configuration Subgroup**: `Configuration` (`6ad986651e6033f9cbeec06c`)  
**Operations Subgroup**: `Operations` (`6ad9b0ee2271f4723cb3b904`)  
**Reference Benchmark**: Odoo 20.0 Community Point of Sale Architecture (`product.combo`, `product.combo.item`, `pos.order.line`)  

---

## 1. Executive Summary & Core Concepts

Phase 5 POS **Order 5** introduces **Product Combos, Customizable Choice Slots, and Hierarchical Order Line Decomposition** into the Nocoly POS back office.

In modern retail and F&B operations, combos (e.g. *Value Meal Deals*, *Hardware Bundles*, *Build-Your-Own Kits*) are fundamentally different from standard standalone products:
- A combo is sold under a **single bundle product** at an attractive base price (e.g., *Creator Studio Bundle* for RM 8,500.00).
- Customers customize their bundle by selecting choices across multiple **Choice Slots** (e.g., choice of computer hardware, input peripheral, audio accessory, or main dish and drinks).
- Each choice slot defines **selection rules**: how many items are included for free (`Free Quantity`), how many can be chosen in total (`Maximum Quantity`), and whether it represents an optional upsell.
- Selecting premium components incurs an **Upgrade Surcharge** (`extra_price`), which dynamically adjusts the order line subtotal without breaking the underlying catalog pricing.

### Architecture Overview

```mermaid
flowchart TD
    subgraph MasterCatalog ["1. Master Catalog & Templates"]
        PROD["Combo Product Template\n(e.g., Creator Studio Bundle - RM 8,500.00)\nType: Combo"] --> VAR["Product Variant\n[MY-BUNDLE-STUDIO]"]
    end

    subgraph ComboConfig ["2. Back-Office Combo Configuration (Configuration Subgroup)"]
        VAR -.->|biz_combo_products| SLOT1["Product Combo Slot 1:\nWorkstation Computer Choice\n(Seq: 10, Free: 1, Max: 1)"]
        VAR -.->|biz_combo_products| SLOT2["Product Combo Slot 2:\nInput Peripheral Choice\n(Seq: 20, Free: 1, Max: 1)"]
        VAR -.->|biz_combo_products| SLOT3["Product Combo Slot 3:\nAccessory / Audio Choice\n(Seq: 30, Free: 1, Max: 1)"]

        SLOT1 --> ITEM1A["Combo Item 1A:\n16GB RAM Silver (Extra: RM 0.00)"]
        SLOT1 --> ITEM1B["Combo Item 1B:\n24GB RAM Space Grey (Extra: +RM 400.00)"]

        SLOT2 --> ITEM2A["Combo Item 2A:\nmyMouse (Extra: RM 0.00)"]
        SLOT2 --> ITEM2B["Combo Item 2B:\nmyKeyboard (Extra: +RM 120.00)"]

        SLOT3 --> ITEM3A["Combo Item 3A:\nUSB-C Hub (Extra: RM 0.00)"]
        SLOT3 --> ITEM3B["Combo Item 3B:\nmyPods Pro (Extra: +RM 600.00)"]
    end

    subgraph OrderDecomposition ["3. Hierarchical POS Order Lines (Operations Subgroup)"]
        ORD["POS Order: POS/2026/10/00003\nTotal: RM 10,450.00 | Paid: RM 10,450.00"]
        ORD --> LINE_PARENT["Parent Line (POL/000005):\n[MY-BUNDLE-STUDIO] Creator Studio Bundle\nUnit Price: RM 8,500.00 | Is Combo Parent: True"]

        LINE_PARENT -.->|combo_parent_id| LINE_C1["Child Line 1 (POL/000006):\nmyBook Pro 14 (24GB RAM Upgrade)\nUnit Price: RM 400.00 (Surcharge)"]
        LINE_PARENT -.->|combo_parent_id| LINE_C2["Child Line 2 (POL/000007):\nmyMouse Standard (Included)\nUnit Price: RM 0.00 (Free)"]
        LINE_PARENT -.->|combo_parent_id| LINE_C3["Child Line 3 (POL/000008):\nmyPods Pro (Audio Upgrade)\nUnit Price: RM 600.00 (Surcharge)"]
    end
```

---

## 2. Navigation Structure in Nocoly CRM

In the left sidebar of the **CRM** application, expand **Point of Sales (POS)**:

```
📁 Point of Sales (POS) (6ac31024a140e4f2c6a1d5a1)
│
├── 📁 Operations (6ad9b0ee2271f4723cb3b904)
│   ├── 📄 Sessions (6ad9aacbcf181d9d863397cc)            <-- Cashier shifts & financial reconciliation
│   ├── 📄 POS Orders (6ad9d4a58b55cec05721fde6)          <-- Orders (Rollup totals, status, payments)
│   ├── 📄 POS Payments (6ad9d4d8fe0c0b51fb8e347c)        <-- Payment tenders (Cash / Bank)
│   └── 📄 POS Order Lines (6ad9d4bfcf181d9d8633a2aa)     <-- [EXTENDED] Parent & child combo order lines
│
└── 📁 Configuration (6ad986651e6033f9cbeec06c)
    ├── 📄 POS Configs (6ad9aab28b55cec05721f228)         <-- POS Terminals
    ├── 📄 POS Payment Methods (6ad9aa9f021d1ae0606ccf5b)  <-- Cash & Bank accounts
    ├── 📄 POS Categories (6adaee1d021d1ae0606cf5d1)       <-- Menu catalog categories
    ├── 📄 Coins & Bills (6adaee298b55cec057221cf9)        <-- Cash drawer denominations
    ├── 📄 POS Notes (6adaee36cf693fce891ad85d)            <-- Preparation notes
    ├── 📄 POS Presets (6adaee45cf181d9d8633c39c)          <-- Dine-in / Takeaway presets
    ├── 📄 POS Printers (6adaee54fe0c0b51fb8e5479)         <-- Hardware kitchen/receipt printers
    ├── 📄 Product Combos (6adaf89a8b55cec057221db5)       <-- [NEW] Combo Choice Slots (Odoo product.combo)
    └── 📄 Combo Items (6adaf8aa021d1ae0606cf66c)          <-- [NEW] Options & Surcharges (Inline subtable)
```

---

## 3. Data Model & Field Specifications

### 3.1 Product Combos (`pos_combos`)
*Odoo 20 Reference: `product.combo` / `pos.combo`*  
Worksheet ID: `6adaf89a8b55cec057221db5` (Shown in Configuration sidebar, `displayType: 1`)

Represents a customizable selection step or slot in a combo meal or bundle (e.g., *"Choose Entree"*, *"Choose Drink"*, *"Workstation Choice"*).

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Combo Choice Name** | `biz_combo_name` | Text (Title) | The descriptive label of this choice slot (e.g. *Workstation Computer Choice*, *Choose a Beverage*). **Required**. |
| **Sequence** | `biz_combo_seq` | Number | Display priority on the POS screen (lowest number appears first). Default: `10`. |
| **Base Price Floor** | `biz_combo_base_price` | Currency (MYR) | Minimum baseline value among products in this choice slot for pro-rating calculations. |
| **Free Quantity** | `biz_combo_qty_free` | Number | How many selections are included free with the base bundle price. Default: `1`. |
| **Maximum Quantity** | `biz_combo_qty_max` | Number | Maximum number of options the customer is allowed to pick in this slot. Default: `1`. |
| **Is Upsell** | `biz_combo_is_upsell` | Checkbox | Check if this slot is an optional add-on rather than a mandatory choice. When checked, `Free Quantity` defaults to `0`. |
| **Applicable Products** | `biz_combo_products` | Relation (`Product Variants`) | Unidirectional link to combo products that include this choice slot. Multiple records allowed. |
| **Combo Items** | `biz_combo_items` | Relation (`pos_combo_items`) | Bidirectional subtable displaying all selectable options under this choice slot. |

---

### 3.2 Combo Items (`pos_combo_items`)
*Odoo 20 Reference: `product.combo.item`*  
Worksheet ID: `6adaf8aa021d1ae0606cf66c` (Hidden from sidebar, `displayType: 2`, embedded inside Product Combos)

Represents an individual selectable product variant inside a choice slot, along with any optional upgrade price.

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Combo Option Name** | `biz_item_name` | Text (Title) | Option label (e.g. *myBook Pro 14" (24GB RAM) - Upgrade (+RM 400.00)*, *myMouse - Standard*). **Required**. |
| **Combo Choice Slot** | `biz_item_combo_id` | Relation (`pos_combos`) | Parent choice slot this option belongs to. **Required**. |
| **Product Variant** | `biz_item_product_id` | Relation (`Product Variants`) | Unidirectional link to the master catalog SKU / variant. **Required**. |
| **Extra Price Surcharge** | `biz_item_extra_price` | Currency (MYR) | Upgrade charge added to the customer's total if this option is chosen. Default: `0.00` (free inclusion). |
| **Original Variant Price** | `biz_item_lst_price` | Currency (MYR) | Regular catalog retail price of this variant (for comparison and margin analysis). |

---

### 3.3 POS Order Lines (`pos_order_lines`) — Extended Schema
*Odoo 20 Reference: `pos.order.line`*  
Worksheet ID: `6ad9d4bfcf181d9d8633a2aa` (Subtable on POS Orders, `displayType: 2`)

Extended to cleanly model the hierarchical relationship between the parent combo meal and its child selections.

| Field Name | Alias | Type | Description & Usage |
|---|---|---|---|
| **Is Combo Parent** | `biz_ord_line_is_combo_parent` | Checkbox | `True` if this order line represents the main combo package/bundle itself. Default: `False`. |
| **Combo Parent Line** | `biz_ord_line_combo_parent` | Relation (`pos_order_lines`) | Self-relation: If this is a child option line, references the parent bundle line (`combo_parent_id`). |
| **Combo Child Lines** | `biz_ord_line_combo_children` | Relation (`pos_order_lines`) | Reverse relation: Lists all child selection lines attached to this parent combo line (`combo_line_ids`). |
| **Combo Option** | `biz_ord_line_combo_item` | Relation (`pos_combo_items`) | Links to the specific `Combo Items` record that was chosen (`combo_item_id`). |
| **Unit Price** | `biz_line_price_unit` | Currency (MYR) | • **For Parent Line**: Base combo package price (e.g. `8,500.00 MYR`).<br/>• **For Child Line**: Surcharge amount (`0.00 MYR` if free, or the upgrade amount e.g. `400.00 MYR`). |
| **Subtotal & Total** | `biz_line_subtotal` / `biz_line_total` | Formula | Declaratively calculated: `price_unit * qty * (1 - discount) + tax`. |

---

## 4. Step-by-Step Cashier & Manager Operating Guide

### Procedure 1: Creating a New Product Combo (Manager)

1. Open **Point of Sales (POS)** ➔ **Configuration** ➔ **Product Combos**.
2. Click **+ Combo Choice**.
3. Fill in the choice slot details:
   - **Combo Choice Name**: e.g., *"Workstation Computer Choice"*.
   - **Sequence**: e.g., `10` (so it appears first).
   - **Free Quantity**: `1` (one selection included in base bundle).
   - **Maximum Quantity**: `1` (customer cannot select multiple computers).
   - **Is Upsell**: Leave unchecked (or check if this is an optional side add-on).
   - **Applicable Combo Products**: Link the master combo product (e.g. `[MY-BUNDLE-STUDIO] SAMPLE Creator Studio Bundle`).
4. Click **Save**.

---

### Procedure 2: Adding Options and Surcharges (Manager)

1. Open the created **Product Combo** record.
2. In the **Combo Items** subtable, click **+ Add Option**:
   - **Standard Inclusion (No Extra Charge)**:
     - Name: `myBook Pro 14" (16GB RAM) - Standard`
     - Product Variant: Select `[MYB-PRO14-1TB-SLV] myBook Pro 14" (16GB RAM, Silver)`
     - Extra Price Surcharge: `0.00`
   - **Upgraded Option (With Surcharge)**:
     - Name: `myBook Pro 14" (24GB RAM) - Upgrade (+RM 400.00)`
     - Product Variant: Select `[MYB-PRO14-1TB-SPG] myBook Pro 14" (24GB RAM, Space Grey)`
     - Extra Price Surcharge: `400.00`
3. Repeat for all other choice slots (e.g., Input Peripherals, Audio Accessories).

---

### Procedure 3: Selling a Combo at the Register (Cashier)

When a customer orders a combo package:

1. In **POS Orders**, click **+ Order**.
2. Fill in the Order header:
   - **Session**: Select the current active shift (e.g. `POS/2026/00001`).
   - **Company**: Select company (e.g. `NOCOLY SDN. BHD.`).
   - **Preset**: Select order mode (e.g. `Dine-in` or `Takeaway`).
3. Click **Save** to generate the order reference (e.g. `POS/2026/10/00003`).

#### Adding the Parent Bundle Line:
4. In the **POS Order Lines** tab, click **+ Line**:
   - **Product**: Select `[MY-BUNDLE-STUDIO] SAMPLE Creator Studio Bundle`
   - **Unit Price**: Enter base combo price (`8,500.00`)
   - **Quantity**: `1`
   - **Tax**: Select tax (e.g. `10% G`)
   - **Is Combo Parent**: **Checked** ✅
   - Save the record (e.g. creates `POL/000005`).

#### Adding the Customer's Choices (Child Lines):
5. Add each chosen option as a child order line:
   - **Choice 1 (Upgraded Laptop)**:
     - Product: `[MYB-PRO14-1TB-SPG] myBook Pro 14" (24GB RAM)`
     - Combo Parent Line: Select `POL/000005`
     - Combo Option: Select `myBook Pro 14" (24GB RAM) - Upgrade (+RM 400.00)`
     - Unit Price: `400.00` (The upgrade surcharge)
     - Quantity: `1`
     - Tax: `10% G`
   - **Choice 2 (Standard Mouse)**:
     - Product: `[MYA-MOUSE] myMouse`
     - Combo Parent Line: Select `POL/000005`
     - Combo Option: Select `myMouse - Standard`
     - Unit Price: `0.00` (Included free)
     - Quantity: `1`
     - Tax: `10% G`
   - **Choice 3 (Upgraded Audio)**:
     - Product: `[MYA-PODS] myPods Pro`
     - Combo Parent Line: Select `POL/000005`
     - Combo Option: Select `myPods Pro - Upgrade (+RM 600.00)`
     - Unit Price: `600.00` (The upgrade surcharge)
     - Quantity: `1`
     - Tax: `10% G`

---

### Procedure 4: Financial Rollup & Payment (Cashier)

Once the child lines are entered, the order totals calculate automatically:

$$\begin{aligned}
\text{Untaxed Amount} &= 8,500.00\text{ (Base)} + 400.00 + 0.00 + 600.00 = 9,500.00\text{ MYR} \\
\text{Taxes (10\%)} &= 950.00\text{ MYR} \\
\text{Order Total} &= 10,450.00\text{ MYR}
\end{aligned}$$

1. In the **POS Payments** tab, click **+ Payment**:
   - **Payment Method**: Select `[SAMPLE] Bank Terminal`
   - **Amount**: `10,450.00`
   - **Reference**: `TXN-COMBO-20261023-01`
2. Save the payment.
3. On the order, verify that:
   - **Amount Paid** = `10,450.00 MYR`
   - **Balance Due** = `0.00 MYR`
4. Set status to **Paid**.

---

## 5. Live Verified Acceptance Records

The following live records prove the end-to-end combo architecture in CRM:

| Record Type | Name / Reference | Record ID | Details |
|---|---|---|---|
| **Product Template** | `SAMPLE Creator Studio Bundle` | `89172f5d-231b-43a8-8afc-bf62f67f6972` | Type: `Combo`, List Price: RM 8,500.00 |
| **Product Variant** | `[MY-BUNDLE-STUDIO]` | `ad8fd837-6040-45a5-9a2c-fd750353a506` | Sales Price: RM 8,500.00 |
| **Product Combo** | `Workstation Computer Choice` | `21ff8854-37a8-46fb-825e-33612f979aee` | Seq: 10, Free: 1, Max: 1, Floor: RM 7,999.00 |
| **Product Combo** | `Input Peripheral Choice` | `3eff913a-2c24-4322-a632-07e346bfce4c` | Seq: 20, Free: 1, Max: 1, Floor: RM 379.00 |
| **Product Combo** | `Accessory / Audio Choice` | `533436cc-51a9-4f73-b5c2-990080b0def9` | Seq: 30, Free: 1, Max: 1, Floor: RM 289.00 |
| **Combo Item** | 16GB RAM Standard | `4eb08eae-07c2-4d40-a12b-f51dc2198040` | Extra: RM 0.00, Regular: RM 7,999.00 |
| **Combo Item** | 24GB RAM Upgrade | `392fe4ff-f5c5-4f68-8529-a46d9568fbbd` | Extra: RM 400.00, Regular: RM 7,999.00 |
| **Combo Item** | myMouse Standard | `b4f8d180-de2b-4ad8-9ab2-a1d7ccbca3b5` | Extra: RM 0.00, Regular: RM 379.00 |
| **Combo Item** | myKeyboard Upgrade | `e15b183f-b27d-4b9c-887a-a9e359b5486d` | Extra: RM 120.00, Regular: RM 499.00 |
| **Combo Item** | USB-C Hub Standard | `2f56a0e1-5b3f-42c1-b05a-4a24109667b1` | Extra: RM 0.00, Regular: RM 289.00 |
| **Combo Item** | myPods Pro Upgrade | `77fcb1a9-38e4-46c9-bf3a-73b7e1777eab` | Extra: RM 600.00, Regular: RM 1,099.00 |
| **POS Order** | `POS/2026/10/00003` | `9181e464-399f-4b5a-a666-fafc02bfc77f` | State: `Paid`, Total: RM 10,450.00 |
| **Parent Line** | `POL/000005` | `e08d5186-4684-4837-8618-ec68310c7b5c` | Price Unit: RM 8,500.00, Total: RM 9,350.00 |
| **Child Line 1** | `POL/000006` | `2bab4ba4-4ae1-4fff-bcba-ded76c1c2db0` | Price Unit: RM 400.00, Total: RM 440.00 |
| **Child Line 2** | `POL/000007` | `d44b838b-b11e-44bf-9c34-779c68bb0008` | Price Unit: RM 0.00, Total: RM 0.00 |
| **Child Line 3** | `POL/000008` | `5299f0b3-c0f6-4872-9236-2600ccc5d4d8` | Price Unit: RM 600.00, Total: RM 660.00 |
| **POS Payment** | `b4c9601d-d1c3-4bb4-9558-2fc9f1bdd2f9` | `b4c9601d-d1c3-4bb4-9558-2fc9f1bdd2f9` | Amount: RM 10,450.00, Method: Bank |

---

## 6. Business Rules & Best Practices

1. **Free Quantity vs. Surcharge Separation**:
   - Items with `extra_price = 0` represent choices that are included in the base combo package without additional cost to the customer.
   - Items with `extra_price > 0` automatically add their surcharge to the child order line unit price.
2. **Kitchen & Prep Routing Integrity**:
   - Because child lines are distinct records referencing the exact `product_id`, category routing from Order 4 (`POS Printers`) functions seamlessly. For example, if a combo includes a burger and a drink, the kitchen prep printer prints the burger line and the bar printer prints the beverage line, each tagged with the parent combo order reference.
3. **Inventory & Cost Accounting Readiness**:
   - Each child order line points directly to its physical SKU variant (`product_id`). When Order 6 (Inventory Bridge) is triggered, stock will be decremented for the specific items chosen by the customer (e.g. 1 unit of Space Grey 24GB laptop, 1 unit of myPods Pro), rather than an abstract bundle placeholder.
