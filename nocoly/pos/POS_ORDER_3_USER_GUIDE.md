# Phase 5 POS: Order 3 Comprehensive User Guide & Operating Manual
## (Session Close & Financial Reconciliation across Orders and Payments)

**Target Application**: CRM Master App (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`)  
**Main Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)  
**Target Worksheet**: `Sessions` (`6ad9aacbcf181d9d863397cc`)  
**Reference Benchmark**: Odoo 20.0 Community POS Closing & Reconciliation Architecture  

---

## 1. Overview & Core Concepts

Phase 5 POS **Order 3** completes the first full transaction lifecycle in the Point of Sale system. While **Order 1** opened cashier shifts with opening cash floats and **Order 2** recorded orders and payments, **Order 3** provides the back-office financial reconciliation and controlled shift closure.

### Key Objectives:
1. **Automated Reconciliation**: Aggregate all sales and payment tenders captured during the shift in real time.
2. **Cash Drawer Control**: Calculate the exact **Expected Cash in Drawer** based on Opening Float + Cash Sales.
3. **Variance & Difference Tracking**: Compare cashier physical drawer counts against expected cash, exposing any cash surplus or shortage (`Closing Difference`).
4. **Shift Finalization & Lockout**: Verify that zero unpaid draft orders remain, time-stamp the closing moment, transition the session to `Closed & Posted`, and automatically advance all completed sales orders from `Paid` to `Posted`.

```mermaid
flowchart TD
    subgraph S1 ["1. Shift End Preparation"]
        A["Cashier Finishes Serving Customers"] --> B["Pre-close Check:\nAre any Orders still in 'New'?"]
        B -- "Yes (Unpaid Orders Exist)" --> C["BLOCK CLOSE\nCashier must Pay or Cancel draft order"]
        B -- "No (All Orders Paid)" --> D["Proceed to Reconciliation"]
    end

    subgraph S2 ["2. Physical Cash Count"]
        D --> E["Count Physical Bills & Coins in Drawer"]
        E --> F["Open Session & Click 'Close & Reconcile'"]
        F --> G["Enter 'Closing Cash Counted' & Notes"]
    end

    subgraph S3 ["3. Automated Finalization (NOCOLY Workflow)"]
        G --> H["Formula Computes:\nClosing Difference = Counted - Expected"]
        H --> I["Session Status moves to 'Closed & Posted'"]
        I --> J["Closing Date permanently stamped"]
        J --> K["Batch-advance all linked Orders to 'Posted'"]
    end
```

---

## 2. Navigation in Nocoly CRM

In the left sidebar of the **CRM** application, locate **Point of Sales (POS)**:

```
📁 Point of Sales (POS) (6ac31024a140e4f2c6a1d5a1)
│
├── 📁 Operations (6ad9b0ee2271f4723cb3b904)
│   ├── 📄 Sessions (6ad9aacbcf181d9d863397cc)            <-- Close & Reconcile shifts here
│   │   ├── 👁️ Active Sessions (6ad9abcd8b55cec05721f332)  <-- Shows 'In Progress' sessions
│   │   ├── 👁️ Session Reconciliation (6adae91efe0c0b51fb8e5410) <-- Shift reconciliation table
│   │   └── 👁️ All (6ad9aacbcf181d9d863397d0)            <-- Complete history
│   │
│   ├── 📄 POS Orders (6ad9d4a58b55cec05721fde6)          <-- Sales Orders
│   └── 📄 POS Payments (6ad9d4d8fe0c0b51fb8e347c)        <-- Individual tenders
│
└── 📁 Configuration (6ad986651e6033f9cbeec06c)
    ├── 📄 POS Configs (6ad9aab28b55cec05721f228)         <-- Register terminals
    └── 📄 POS Payment Methods (6ad9aa9f021d1ae0606ccf5b)  <-- Tender rules (Cash / Bank)
```

---

## 3. Financial Reconciliation Math (How the System Computes)

The system automatically calculates and updates reconciliation metrics across `POS Payments` and `Sessions`:

| Metric | Field Alias | Type / Calculation | Meaning |
|---|---|---|---|
| **Orders Count** | `biz_ses_order_count` | Rollup (Count) | Number of sales orders processed in this shift |
| **Total Gross Sales** | `biz_ses_total_sales` | Rollup (Sum) | Total revenue value of all orders |
| **Total Payments** | `biz_ses_total_payments` | Rollup (Sum) | Total payments collected across all tenders |
| **Cash Payments Received** | `biz_ses_cash_payments` | Rollup (Sum) | Sum of cash payments only (`biz_pmt_is_cash == 1`) |
| **Bank Payments Received** | `biz_ses_bank_payments` | Formula | `$biz_ses_total_payments$ - $biz_ses_cash_payments$` |
| **Opening Cash Float** | `biz_ses_opening_balance` | Currency | Cash float counted at register opening (Order 1) |
| **Expected Cash in Drawer** | `biz_ses_expected_cash` | Formula | `Opening Cash Float + Cash Payments Received` |
| **Closing Cash Counted** | `biz_ses_closing_balance` | Currency | Physical cash counted by cashier at end of shift |
| **Closing Difference** | `biz_ses_closing_difference` | Formula | `Closing Cash Counted - Expected Cash in Drawer` |

$$\text{Expected Cash} = \text{Opening Float} + \text{Cash Sales Received}$$
$$\text{Closing Difference} = \text{Closing Cash Counted} - \text{Expected Cash}$$

---

## 4. Step-by-Step Operational Guide for Cashiers & Managers

### Step 1: Pre-Close Order Check (Audit for Drafts)
> **Rule**: An active session **cannot** be closed if there are orders left unpaid in `New` state.

1. Navigate to `Point of Sales (POS)` ➔ `Operations` ➔ `POS Orders`.
2. Inspect the **Orders by Status** (Kanban) or **Orders List** view.
3. Check the `New` column:
   * If any order is in `New` status, either:
     * **Take Payment**: Open order, click **`Register Payment`**, collect tender, and click **`Validate Order`** to advance to `Paid`.
     * **Cancel Order**: If the customer walked away, mark the status as `Cancelled`.
4. Ensure zero orders remain in `New` status for the active session.

---

### Step 2: Physical Cash Drawer Count
1. Close the cashier window / register.
2. Open the physical cash drawer.
3. Count all bills and coins physically present in the drawer.
4. Record the total counted amount (e.g., `3,610.00 MYR`).

---

### Step 3: Trigger "Close & Reconcile" Action
1. Navigate to `Point of Sales (POS)` ➔ `Operations` ➔ `Sessions`.
2. Switch to the **`Session Reconciliation`** view (or open your `In Progress` session card in **`Active Sessions`**).
3. Click the blue action button **`Close & Reconcile`**:
   * *In table view*: Located under the quick action column on your session row.
   * *In record detail*: Located in the top action bar.
4. An interactive modal dialog will appear:
   * **Closing Cash Counted** (`biz_ses_closing_balance`): Enter the exact physical drawer count (e.g. `3610.00`).
   * **Closing Notes** (`biz_ses_closing_notes`): Enter any closing remarks (e.g., *"Shift 1 closed. Counted: 10x RM100, 40x RM50, balanced."*).
5. Click **Confirm**.

---

### Step 4: System Automatic Validation & Posting
Upon submission, the automated workflow (`WF_POS_Session_Close`, `6adae8d21dea6a77843dc661`) executes:

1. **Pre-Close Check**:
   * If any order linked to this session is in `New` status, the workflow halts and sends an internal alert notice:
     > *"Cannot close session: There are still unpaid orders in draft (New) state. Please pay or cancel all orders before closing the session."*
2. **Reconciliation Variance**:
   * The system evaluates `biz_ses_closing_difference`:
     * If `Closing Cash Counted == Expected Cash`: Difference displays **`0.00 MYR`** (Balanced).
     * If `Closing Cash Counted < Expected Cash`: Difference displays a negative amount (e.g. **`-10.00 MYR`**, Shortage).
     * If `Closing Cash Counted > Expected Cash`: Difference displays a positive amount (e.g. **`+10.00 MYR`**, Surplus).
3. **Session Closure**:
   * **Status** (`biz_ses_state`) transitions to **`Closed & Posted`**.
   * **Closing Date** (`biz_ses_stop_at`) is permanently stamped with the current time.
4. **Order Finalization**:
   * All linked orders in status **`Paid`** are automatically batch-updated to **`Posted`**, locking the sales records as finalized.

---

## 5. Live Acceptance Example (Walkthrough of Session `POS/2026/00002`)

To inspect a live verified example in your CRM application:

1. Open `Sessions` and view record **`POS/2026/00002`**:
   * **Session ID**: `POS/2026/00002` (`rowId: 96ee0618-4a1a-4db9-b492-ce26f239dc13`)
   * **Terminal**: `[SAMPLE] POS Shop Cash & Bank`
   * **Status**: `Closed & Posted`
   * **Opened**: `2026-10-22 14:24:00` by Boon Hong Chai
   * **Closed**: `2026-10-23 12:58:00`
2. **Reconciliation Details**:
   * **Opening Cash Float**: `150.00 MYR`
   * **Orders Count**: `2`
   * **Total Gross Sales**: `8,324.86 MYR`
   * **Total Payments**: `8,460.00 MYR`
   * **Cash Payments Received**: `3,460.00 MYR`
   * **Bank Payments Received**: `5,000.00 MYR`
   * **Expected Cash in Drawer**: `3,610.00 MYR` ($150 + 3,460$)
   * **Closing Cash Counted**: `3,610.00 MYR`
   * **Closing Difference**: `0.00 MYR` (Perfect Balance)
3. **Linked Orders**:
   * `POS/2026/10/00001` (Total 7,882.06 MYR) $\rightarrow$ Status: **`Posted`**
   * `POS/2026/10/00002` (Total 442.80 MYR) $\rightarrow$ Status: **`Posted`**

---

## 6. Operational Troubleshooting & Guardrails

| Situation / Question | System Behavior & Root Cause | Recommended Action |
|---|---|---|
| **Cannot click 'Close & Reconcile'** | The button is grayed out or not visible. | Check the session status. The button is only enabled when the session is currently in **`In Progress`** status. |
| **Close blocked by alert** | An alert notification pop-up states unpaid orders exist. | Open `POS Orders`, filter by this session, locate any orders in `New` state, and either validate them with tender or cancel them. |
| **Drawer has a Cash Difference** (e.g. -5.00 MYR) | Cash counted physically does not match `Expected Cash`. | Verify that no loose change was dropped. Enter the exact physical count and explain the variance in **`Closing Notes`**. The difference remains visible for manager audit. |
| **Bank/Card payments reconciliation** | Bank payments do not go into the cash drawer. | Bank/Card amounts (`biz_ses_bank_payments`) are automatically separated from drawer cash. Compare the Bank total against the settlement slip printed by your physical EDC terminal. |
| **Can a closed session be reopened?** | Status `Closed & Posted` is read-only and final. | In accordance with Odoo 20 accounting compliance, closed sessions cannot be reopened. If new sales need to be made, open a fresh session from `POS Configs`. |

---

## 7. Summary of End-to-End POS Milestones

With Orders 1, 2, and 3 complete, the core POS lifecycle is fully operating:

$$\text{Order 1: Setup \& Open Shift} \longrightarrow \text{Order 2: Sales \& Tenders} \longrightarrow \text{Order 3: Reconcile \& Close Shift}$$

Next upcoming milestone in [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md) is **Order 4 (POS Categories, Bills, Notes, Presets, Printers)**.
