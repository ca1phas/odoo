# Phase 5 POS: Order 1 Comprehensive User Guide & Operating Manual
## (Payment Methods → Terminal Configs → Controlled Session Opening)

**Target Application**: CRM Master App (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`)  
**Main Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)  
**Reference Benchmark**: Odoo 20.0 Community POS Core Architecture  

---

## 1. Overview & Core Concepts

Phase 5 POS **Order 1** establishes the foundation of the Point of Sale system in Nocoly HAP. Before any sales orders can be placed or tenders accepted (Order 2), the system requires:
1. **Payment Methods**: Defining accepted tenders (Cash, Bank/Card, Customer Accounts) and linking them to accounts.
2. **POS Configs (Terminals)**: Defining physical registers/counters with assigned payment methods and cash drawer rules.
3. **Sessions**: Managing cashier shift lifecycles, physical cash float counts, and opening timestamps.

```mermaid
flowchart TD
    subgraph Config ["1. Configuration Subgroup"]
        PM["POS Payment Methods\n(Cash, Bank Terminal, QR)"]
        CFG["POS Configs\n(Counter 1, Kiosk 2)"]
        PM -- "Assigned to" --> CFG
    end

    subgraph Ops ["2. Operations Subgroup"]
        SES["Sessions\n(Shift POS/2026/00001)"]
        ORD["POS Orders\n(Order 2 Module)"]
    end

    CFG -- "Cashier clicks 'Open Session'" --> SES
    SES -- "State: In Progress" --> ORD
```

---

## 2. Navigation in Nocoly CRM

In the left sidebar of the **CRM** application, locate **Point of Sales (POS)**:

```
📁 Point of Sales (POS) (6ac31024a140e4f2c6a1d5a1)
│
├── 📁 Operations (6ad9b0ee2271f4723cb3b904)
│   ├── 📄 Sessions (6ad9aacbcf181d9d863397cc)           <-- Daily Shift Operations
│   ├── 📄 POS Orders (6ad9d4a58b55cec05721fde6)         <-- Sales Transactions (Order 2)
│   └── 📄 POS Payments (6ad9d4d8fe0c0b51fb8e347c)       <-- Recorded Tenders (Order 2)
│
└── 📁 Configuration (6ad986651e6033f9cbeec06c)
    ├── 📄 POS Configs (6ad9aab28b55cec05721f228)        <-- Cash Register Terminals
    └── 📄 POS Payment Methods (6ad9aa9f021d1ae0606ccf5b) <-- Payment Types Setup
```

---

## 3. Step-by-Step Operational Workflows

### Workflow A: Setting Up Payment Methods
> **Role**: System Admin / Store Manager  
> **Location**: `Point of Sales (POS)` ➔ `Configuration` ➔ `POS Payment Methods`  

1. Navigate to **POS Payment Methods** and click **`+ Payment Method`**.
2. Complete the form fields:
   * **Method Name** (`biz_pm_name`): A clear title (e.g. `Cash Drawer 1`, `Maybank EDC Terminal`, `Touch 'n Go QR`).
   * **Payment Type** (`biz_pm_type`):
     * `Cash`: Subject to physical drawer counts and opening/closing float control.
     * `Bank`: Electronic/card payments (no cash drawer count required).
     * `Customer Account`: Credit terms.
   * **Sequence** (`biz_pm_sequence`): Display priority (lower numbers appear first).
   * **Integration** (`biz_pm_integration`): Set to `None required`, `Terminal`, or `Quick Pay (QR Code)`.
   * **Company** (`biz_pm_company_id`): Select `NOCOLY SDN. BHD.`.
   * **Journal** (`biz_pm_journal_id`): (Optional) Select corresponding accounting journal (`Cash` or `Bank`).
   * **Active** (`biz_pm_active`): Ensure checked (`1`).
3. Click **Save**.

---

### Workflow B: Configuring a Cash Register Terminal
> **Role**: Store Manager  
> **Location**: `Point of Sales (POS)` ➔ `Configuration` ➔ `POS Configs`  

1. Navigate to **POS Configs** and click **`+ Configuration`**.
2. Fill in the register parameters:
   * **Point of Sale Name** (`biz_cfg_name`): Name of register (e.g. `Main Cashier 01`, `Self-Service Kiosk`).
   * **Company** (`biz_cfg_company_id`): Select `NOCOLY SDN. BHD.`.
   * **Sales Journal** (`biz_cfg_journal_id`): Sales journal used for invoices.
   * **Payment Methods** (`biz_cfg_payment_method_ids`): Select all accepted tenders.
   * **Active** (`biz_cfg_active`): Ensure checked (`1`).
3. Click **Save**.

> [!IMPORTANT]
> **Business Integrity Rules Enforced by the System**:
> - **At least 1 Payment Method Required**: A terminal without payment methods cannot be opened.
> - **At most 1 Cash Method**: A terminal cannot have two cash drawer methods.
> - **Automatic Cash Control**: If any linked payment method is of type `Cash`, the system automatically activates Advanced Cash Control.

---

### Workflow C: Daily Shift Opening (Cashier Procedure)

#### Step 1: Open the Terminal Session
1. Go to `Point of Sales (POS)` ➔ `Configuration` ➔ `POS Configs`.
2. Select the **POS Terminals** view.
3. Find your register row and click the blue **`Open Session`** button.
4. What happens behind the scenes:
   * The automated workflow `WF_POS_OpenSession` runs instantly.
   * If an active session already exists for this register, the system reuses it without creating duplicates.
   * If no active session exists, a new session is created in status **`Opening Control`** with a sequential ID (e.g., `POS/2026/00001`), linking you as the opening cashier.

#### Step 2: Physical Cash Float Verification
1. Go to `Point of Sales (POS)` ➔ `Operations` ➔ `Sessions`.
2. Switch to the **Active Sessions** view.
3. Click to open your session record (currently in `Opening Control` status).
4. Click the green custom action button **`Confirm Opening`**.
5. A modal dialog will appear:
   * **Opening Cash Counted** (`biz_ses_opening_balance`):
     * *For Cash Terminals*: Count the physical bills and coins in the drawer and enter the total float (e.g. `150.00`).
     * *For Bank/Card-Only Terminals*: Leave blank.
   * **Opening Notes** (`biz_ses_opening_notes`): Enter any note (e.g. *"Float verified: 10x RM10, 10x RM5"*).
6. Click **Confirm**.

#### Step 3: Shift Active (`In Progress`)
* The session state immediately transitions to **`In Progress`**.
* The **Opening Date** (`biz_ses_start_at`) is permanently time-stamped.
* The register is now fully unlocked for **Order 2** sales (creating `POS Orders`, adding `POS Order Lines`, and receiving `POS Payments`).

---

## 4. Operational Troubleshooting & Guardrails

| Issue / Symptom | Root Cause | Solution |
|---|---|---|
| Clicking `Open Session` does not create a new session | The terminal already has an active, unclosed session. | The system is designed to prevent duplicate active shifts. Open `Sessions` and resume your existing `In Progress` session. |
| Error: *"Must have at least one payment method configured"* | The POS Config has no payment methods linked in `biz_cfg_payment_method_ids`. | Edit the POS Config record, select at least one Payment Method, and re-click `Open Session`. |
| Cannot manually change Status to `Closed & Posted` | Form permission is strictly read-only (`isReadOnly: true`). | Session closure requires formal cash reconciliation in **Order 3**; manual status editing is intentionally blocked to protect audit integrity. |
| Re-clicking `Confirm Opening` | Idempotent design. | Re-submitting will not overwrite the original opening timestamp or opening cash count. |

---

## 5. Live Verified Example Records

To inspect working examples in your environment:

* **Bank-Only Session**:
  * **Session ID**: `POS/2026/00001` (`rowId: 41245bed-8207-44e0-96f3-898cd08aecf2`)
  * **Terminal**: `[SAMPLE] POS Shop Bank Only`
  * **Status**: `In Progress`, Opening cash float: `None`
* **Cash & Bank Session**:
  * **Session ID**: `POS/2026/00002` (`rowId: 96ee0618-4a1a-4db9-b492-ce26f239dc13`)
  * **Terminal**: `[SAMPLE] POS Shop Cash & Bank`
  * **Status**: `In Progress`, Opening cash float: `150.00 MYR`
  * **Linked Orders**: Currently linked to live test orders from Order 2 (`POS/2026/10/00001` and `POS/2026/10/00002`).

---

## 6. Next Lifecycle Step: Order 2 & Order 3

With Order 1 verified and shifts running in `In Progress`:
* **Order 2 (Completed)**: Cashiers record sales orders, calculate discounts, SST taxes, tenders, and change.
* **Order 3 (Next)**: Session closing control, counting drawer cash at end-of-day, calculating differences, and closing & posting.
