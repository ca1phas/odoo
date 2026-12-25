# Phase 5 POS Order 5: Technical Walkthrough & Verification

## 1. Summary of Changes

Phase 5 Order 5 adds product combo configuration and order-line modeling matching Odoo 20.0 Community:
- Created `Product Combos` (`pos_combos`, `product.combo`) and `Combo Items` (`pos_combo_items`, `product.combo.item`).
- Placed both worksheets into subgroup **Configuration** (`6ad986651e6033f9cbeec06c`) under **Point of Sales (POS)** (`6ac31024a140e4f2c6a1d5a1`).
- Preserved zero mutation on existing team master tables: all relationships to `Product Variants` are strictly unidirectional.
- Extended `POS Order Lines` with `combo_parent_id` (self-relation), `combo_children` (reverse self-relation), `combo_item_id`, and `is_combo_parent`.
- Reordered Configuration subgroup items via `sort_app_items`.
- Verified live end-to-end calculations by creating a complete combo transaction.

---

## 2. Live Entity Inventory

| Entity Name | Worksheet ID | Alias | Display Type | Parent Subgroup |
|---|---|---|---|---|
| Product Combos | `6adaf89a8b55cec057221db5` | `pos_combos` | 1 (Sidebar) | Configuration (`6ad986651e6033f9cbeec06c`) |
| Combo Items | `6adaf8aa021d1ae0606cf66c` | `pos_combo_items` | 2 (Hidden subtable) | Configuration (`6ad986651e6033f9cbeec06c`) |
| POS Order Lines (Extended) | `6ad9d4bfcf181d9d8633a2aa` | `pos_order_lines` | 2 (Hidden subtable) | Operations (`6ad9b0ee2271f4723cb3b904`) |
| POS Orders | `6ad9d4a58b55cec05721fde6` | `pos_orders` | 1 (Sidebar) | Operations (`6ad9b0ee2271f4723cb3b904`) |

---

## 3. Verified Sample Records

### 3.1 Product Template & Variant
- Template: `SAMPLE Creator Studio Bundle` (`89172f5d-231b-43a8-8afc-bf62f67f6972`), Type: `Combo`.
- Variant: `[MY-BUNDLE-STUDIO] SAMPLE Creator Studio Bundle` (`ad8fd837-6040-45a5-9a2c-fd750353a506`), Sales Price: `8500.00 MYR`.

### 3.2 Product Combos (Choice Slots)
1. `Workstation Computer Choice` (`21ff8854-37a8-46fb-825e-33612f979aee`), Sequence: 10, Free: 1, Max: 1, Floor Price: 7,999.00 MYR.
2. `Input Peripheral Choice` (`3eff913a-2c24-4322-a632-07e346bfce4c`), Sequence: 20, Free: 1, Max: 1, Floor Price: 379.00 MYR.
3. `Accessory / Audio Choice` (`533436cc-51a9-4f73-b5c2-990080b0def9`), Sequence: 30, Free: 1, Max: 1, Floor Price: 289.00 MYR.

### 3.3 Combo Items
- Under Workstation Choice:
  - `myBook Pro 14" (16GB RAM) - Standard` (`4eb08eae-07c2-4d40-a12b-f51dc2198040`): Extra `0.00 MYR`.
  - `myBook Pro 14" (24GB RAM) - Upgrade (+RM 400.00)` (`392fe4ff-f5c5-4f68-8529-a46d9568fbbd`): Extra `400.00 MYR`.
- Under Input Peripheral Choice:
  - `myMouse - Standard` (`b4f8d180-de2b-4ad8-9ab2-a1d7ccbca3b5`): Extra `0.00 MYR`.
  - `myKeyboard - Upgrade (+RM 120.00)` (`e15b183f-b27d-4b9c-887a-a9e359b5486d`): Extra `120.00 MYR`.
- Under Accessory / Audio Choice:
  - `USB-C Hub - Standard` (`2f56a0e1-5b3f-42c1-b05a-4a24109667b1`): Extra `0.00 MYR`.
  - `myPods Pro - Upgrade (+RM 600.00)` (`77fcb1a9-38e4-46c9-bf3a-73b7e1777eab`): Extra `600.00 MYR`.

### 3.4 POS Order Verification (`POS/2026/10/00003`)
- **Row ID**: `9181e464-399f-4b5a-a666-fafc02bfc77f`
- **Session**: `POS/2026/00001` (`41245bed-8207-44e0-96f3-898cd08aecf2`)
- **Status**: `Paid`
- **Lines (4 total)**:
  - Parent: `POL/000005` (`e08d5186-4684-4837-8618-ec68310c7b5c`) - Creator Studio Bundle, Price: `8500.00`, Subtotal: `8500.00`, Total: `9350.00`
  - Child 1: `POL/000006` (`2bab4ba4-4ae1-4fff-bcba-ded76c1c2db0`) - Workstation 24GB Upgrade, Price: `400.00`, Subtotal: `400.00`, Total: `440.00`
  - Child 2: `POL/000007` (`d44b838b-b11e-44bf-9c34-779c68bb0008`) - myMouse Standard, Price: `0.00`, Subtotal: `0.00`, Total: `0.00`
  - Child 3: `POL/000008` (`5299f0b3-c0f6-4872-9236-2600ccc5d4d8`) - myPods Pro Upgrade, Price: `600.00`, Subtotal: `600.00`, Total: `660.00`
- **Financial Aggregation Check**:
  - Untaxed Amount: $8500 + 400 + 0 + 600 = 9500.00\text{ MYR}$
  - Taxes (10%): $950.00\text{ MYR}$
  - Total: $10450.00\text{ MYR}$
  - Payment: $10450.00\text{ MYR}$ via Bank Terminal (`b4c9601d-d1c3-4bb4-9558-2fc9f1bdd2f9`)
  - Amount Due: $0.00\text{ MYR}$
