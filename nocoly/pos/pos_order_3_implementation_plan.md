# Phase 5 POS: Order 3 Implementation Plan
## (Session Close & Reconciliation across Orders and Payments)

## Goal Description
Build Order 3 of the Point of Sale module in the master CRM application (`appId: 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`), strictly adhering to Odoo 20.0 Community reference semantics and the settled design decisions from `/grill-me`.

The exit condition defined in [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md) is:
> **Expected payment totals can be compared with counted amounts, differences are visible, and a session cannot be marked closed without the defined close checks.**

---

## Settled Architecture & Decisions

1. **Direct Session Payment Linking**:
   - Add bidirectional relation between `POS Payments` and `Sessions` (`biz_pmt_session_id` on payments, `biz_ses_payment_ids` on sessions).
   - Ensure "Register Payment" passes the order's session or a workflow auto-assigns it.

2. **Metrics & Financial Reconciliation on `Sessions`**:
   - `biz_ses_order_count`: Rollup count of linked `POS Orders`.
   - `biz_ses_total_sales`: Rollup sum of `POS Orders.biz_ord_amount_total` (Total Gross Sales).
   - `biz_ses_total_payments`: Rollup sum of `POS Payments.biz_pmt_amount`.
   - `biz_ses_cash_payments`: Rollup sum of cash tenders (or formula / filtered rollup).
   - `biz_ses_bank_payments`: Rollup sum or formula ($biz_ses_total_payments - biz_ses_cash_payments).
   - `biz_ses_expected_cash`: Formula `$biz_ses_opening_balance$ + $biz_ses_cash_payments$` (Opening Cash Counted + Cash Received).
   - `biz_ses_closing_difference`: Formula `$biz_ses_closing_balance$ - $biz_ses_expected_cash$` (Counted Cash - Expected Cash).

3. **Cashier Operation & Close Workflow**:
   - **Custom Action**: "Close & Reconcile" on `Sessions` (`btn_close_session`), enabled when status is `In Progress`.
   - **Dialog**: Prompts the cashier for `Closing Cash Counted` (`biz_ses_closing_balance`) and `Closing Notes` (`biz_ses_closing_notes`).
   - **Validation Rule**: Workflow checks that no linked order remains in status `New` (draft). If an unpaid order is found, the workflow stops and alerts the cashier.
   - **Status Synchronization**:
     - Sets Session status to `Closed & Posted` (`f409dc63-2a41-45f6-97d2-7b180c0f755d`).
     - Sets `Closing Date` (`biz_ses_stop_at`) to current timestamp.
     - Batch-updates all linked orders from `Paid` (`33b849b3-2374-43a8-a253-f34446a64f47`) to `Posted` (`06ac3f60-8ac2-496d-98e7-d994a578666b`).

4. **Non-Interference Guarantee**:
   - Zero mutation on team shared master tables (`Contacts`, `Products`, `Product Variants`, `Taxes`, `Companies`, `Journals`).
   - All mutations strictly confined to POS module worksheets (`Sessions`, `POS Orders`, `POS Payments`).

---

## Detailed Implementation Steps

### Step 1: Add Relation Field between POS Payments and Sessions
- Add relation control on `POS Payments` (`6ad9d4d8fe0c0b51fb8e347c`):
  - Control Name: `Session`
  - Alias: `biz_pmt_session_id`
  - Target: `Sessions` (`6ad9aacbcf181d9d863397cc`)
  - Target Field Name: `Payments`
  - Target Field Alias: `biz_ses_payment_ids`
  - `bidirectional: true`
- Backfill existing sample payment records (`PAY/2026/00003`, `PAY/2026/00004`) to link to session `POS/2026/00002`.

### Step 2: Implement Reconciliation Fields & Formulas on Sessions
On `Sessions` (`6ad9aacbcf181d9d863397cc`):
- `biz_ses_order_count`: Rollup count from `biz_ses_order_ids`.
- `biz_ses_total_sales`: Rollup sum of `biz_ord_amount_total` from `biz_ses_order_ids`.
- `biz_ses_total_payments`: Rollup sum of `biz_pmt_amount` from `biz_ses_payment_ids`.
- `biz_ses_cash_payments`: Rollup sum of `biz_pmt_amount` from `biz_ses_payment_ids` (where payment method is Cash Drawer).
- `biz_ses_bank_payments`: Formula `$biz_ses_total_payments$ - $biz_ses_cash_payments$`.
- `biz_ses_expected_cash`: Formula `$biz_ses_opening_balance$ + $biz_ses_cash_payments$`.
- Update `biz_ses_closing_difference`: Formula `$biz_ses_closing_balance$ - $biz_ses_expected_cash$`.

### Step 3: Create Close & Reconcile Custom Action & Workflow
- Custom Action on `Sessions`: "Close & Reconcile"
- Workflow `WF_POS_Session_Close`:
  - Condition: Session is `In Progress`.
  - Check: Check if any linked order has status `New`.
  - Update Session: State = `Closed & Posted`, `Closing Date` = `now()`.
  - Update Orders: For all linked orders in `Paid`, set State = `Posted`.

### Step 4: End-to-End Verification
- Test 1: Negative test - Create a temporary order in `New` state, attempt to close session -> verify blocked.
- Test 2: Happy path - Input Closing Cash Counted on sample session `POS/2026/00002`, trigger "Close & Reconcile".
- Test 3: Verify Expected Cash, Closing Difference, Session Status (`Closed & Posted`), and Orders Status (`Posted`).
