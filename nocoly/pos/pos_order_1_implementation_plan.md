# Phase 5 POS: Order 1 Implementation Plan (Revised)
## (POS Payment Methods → POS Configs → Sessions)

## Goal Description
Implement Order 1 of the Point of Sale back office in the CRM master app (appId: `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, organization: **Nocoly** `f887b7cc-6832-416c-8e7e-c730aec70a21`), matching Odoo 20.0 Community reference semantics.

> [!IMPORTANT]
> **Zero Mutation on Existing Worksheets**:
> In accordance with user instruction, **all worksheets for Order 1 will be created as brand-new worksheets** under the group **Point of Sales (POS)**. Existing worksheets—including the starter worksheet `6ad986c3cf181d9d86338f55`, `Journals`, `Companies`, and `Chart of Accounts`—**will not be modified**. All relations from POS worksheets to existing team worksheets will be unidirectional (`bidirectional: false`) so that no reverse fields are injected into existing team tables.

---

## User Review Required

> [!NOTE]
> **Summary of Key Architecture Constraints**:
> 1. **Three Brand-New Worksheets**:
>    - `POS Payment Methods` (NEW, alias `pos_payment_methods`)
>    - `POS Configs` (NEW, alias `pos_configs`)
>    - `Sessions` (NEW, alias `pos_sessions`)
> 2. **Group Placement**: Under section `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`).
> 3. **Non-Invasive Relations**: Any link pointing to pre-existing tables (`Companies`, `Journals`, `Chart of Accounts`) is strictly unidirectional (`bidirectional: false`).
> 4. **Controlled Actions**:
>    - `POS Configs`: Custom Action **"Open Session"** backed by sequential-queue workflow `WF_POS_OpenSession` (validates config, enforces single active session idempotency, creates Session in `Opening Control`).
>    - `Sessions`: Custom Action **"Confirm Opening"** with action dialog (prompts for `Opening Cash Counted` if `cash_control` applies and `Opening Notes`, stamps `start_at`, moves state to `In Progress`).
> 5. **Acceptance Verification**: Seed labelled `[SAMPLE]` records across the new worksheets to test all 11 acceptance checks from [PLAN.md](file:///d:/OneDrive%20-%20NOCOLY.COM%20LIMITED/Odoo%20Replication/PLAN.md).

---

## Open Questions
None. All design requirements and team boundaries have been accounted for.

---

## Proposed Changes

### Data Model & Relationship Topology

```mermaid
erDiagram
    COMPANIES ||--o{ POS_CONFIGS : "company_id (unidirectional)"
    COMPANIES ||--o{ POS_PAYMENT_METHODS : "company_id (unidirectional)"
    JOURNALS ||--o{ POS_CONFIGS : "journal_id (sales, unidirectional)"
    JOURNALS ||--o{ POS_PAYMENT_METHODS : "journal_id (cash/bank, unidirectional)"
    CHART_OF_ACCOUNTS ||--o{ POS_PAYMENT_METHODS : "accounts (unidirectional)"
    POS_CONFIGS ||--o{ POS_PAYMENT_METHODS : "payment_method_ids (M2M bidirectional)"
    POS_CONFIGS ||--o{ SESSIONS : "config_id (1:N bidirectional)"
    POS_CONFIGS ||--o| SESSIONS : "current_session_id (1:1 active)"
```

---

### Component 1: POS Payment Methods

#### [NEW] Worksheet `POS Payment Methods`
- **Worksheet Name**: `POS Payment Methods`
- **Alias**: `pos_payment_methods`
- **Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)
- **Button Name**: `Payment Method`

| Field Name | Alias | Type | Layout (row, span) | Configuration & Options |
|---|---|---|---|---|
| Method Name | `biz_pm_name` | Text | (0, 6) | `isTitle: true`, `required: true` |
| Payment Type | `biz_pm_type` | Dropdown | (0, 6) | Options: `Cash` (#00C345), `Bank` (#FFE7B1), `Customer Account` (#C0E6FC); `required: true`, `isColorOptions: true` |
| Sequence | `biz_pm_sequence` | Number | (1, 6) | Precision: 0, default: `10` |
| Active | `biz_pm_active` | Checkbox | (1, 6) | Default: `1` (checked) |
| Integration | `biz_pm_integration` | Dropdown | (2, 6) | Options: `None required`, `Terminal`, `Quick Pay (QR Code)`, `Cash Machine`, `Bank App (QR Code)`; default: `None required` |
| Journal | `biz_pm_journal_id` | Relation | (2, 6) | Target: `Journals` (`6aa8f5191204328eb1af162a`), `bidirectional: false` (unidirectional, protects Journals), displayMode `dropdown` |
| Company | `biz_pm_company_id` | Relation | (3, 6) | Target: `Companies` (`6ad980d7021d1ae0606cc6d8`), `bidirectional: false`, default: NOCOLY SDN. BHD. |
| Outstanding Account | `biz_pm_outstanding_account_id` | Relation | (3, 6) | Target: `Chart of Accounts` (`6aaa92ae805aef70328667da`), `bidirectional: false` |
| Intermediary Account | `biz_pm_receivable_account_id` | Relation | (4, 6) | Target: `Chart of Accounts` (`6aaa92ae805aef70328667da`), `bidirectional: false` |
| Remarks / Description | `biz_pm_notes` | Text | (4, 6) | `textMode: multiLine` |

---

### Component 2: POS Configs

#### [NEW] Worksheet `POS Configs`
- **Worksheet Name**: `POS Configs`
- **Alias**: `pos_configs`
- **Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)
- **Button Name**: `Configuration`

| Field Name | Alias | Type | Layout (row, span) | Configuration & Options |
|---|---|---|---|---|
| Point of Sale Name | `biz_cfg_name` | Text | (0, 6) | `isTitle: true`, `required: true` |
| Company | `biz_cfg_company_id` | Relation | (0, 6) | Target: `Companies` (`6ad980d7021d1ae0606cc6d8`), `bidirectional: false`, `required: true` |
| Sales Journal | `biz_cfg_journal_id` | Relation | (1, 6) | Target: `Journals` (`6aa8f5191204328eb1af162a`), `bidirectional: false` |
| Payment Methods | `biz_cfg_payment_method_ids` | Relation | (1, 6) | Target: `POS Payment Methods` (`pos_payment_methods`), `isMultiple: true`, `bidirectional: true` |
| Advanced Cash Control | `biz_cfg_cash_control` | Checkbox | (2, 6) | Checked if linked methods include `Cash`. Auto-managed by workflow. |
| Active | `biz_cfg_active` | Checkbox | (2, 6) | Default: `1` (checked) |
| Current Session | `biz_cfg_current_session_id` | Relation | (3, 6) | Target: `Sessions` (`pos_sessions`), single relation, read-only |
| Has Active Session | `biz_cfg_has_active_session` | Checkbox | (3, 6) | Checked if active session is in progress, read-only |
| Last Validation Error | `biz_cfg_last_validation_error` | Text | (4, 12) | Displays validation failure messages, read-only |

---

### Component 3: Sessions

#### [NEW] Worksheet `Sessions`
- **Worksheet Name**: `Sessions`
- **Alias**: `pos_sessions`
- **Section**: `Point of Sales (POS)` (`6ac31024a140e4f2c6a1d5a1`)
- **Button Name**: `Session`

| Field Name | Alias | Type | Layout (row, span) | Configuration & Options |
|---|---|---|---|---|
| Session ID | `biz_ses_name` | AutoNumber | (0, 6) | `isTitle: true`, format: `POS/{yyyy}/{sequence:5}`, length 5 |
| POS Configuration | `biz_ses_config_id` | Relation | (0, 6) | Target: `POS Configs` (`pos_configs`), single relation, `required: true`, `bidirectional: true` |
| Opened By | `biz_ses_user_id` | Collaborator | (1, 6) | `isMultiple: false`, default: `currentUser`, `required: true` |
| Status | `biz_ses_state` | Dropdown | (1, 6) | Options: `Opening Control` (#FFE7B1), `In Progress` (#2D46C4), `Closing Control` (#FF9300), `Closed & Posted` (#00C345); `isColorOptions: true`, default: `Opening Control`, read-only on form |
| Opening Date | `biz_ses_start_at` | DateTime | (2, 6) | Format: `YYYY-MM-DD HH:mm:ss`, read-only, set upon confirmation |
| Closing Date | `biz_ses_stop_at` | DateTime | (2, 6) | Format: `YYYY-MM-DD HH:mm:ss`, read-only (deferred to Order 3) |
| Opening Cash Counted | `biz_ses_opening_balance` | Currency | (3, 6) | Code: `MYR`, precision: 2; required if config has cash control |
| Opening Notes | `biz_ses_opening_notes` | Text | (3, 6) | Multi-line text for opening comments |
| Closing Cash Counted | `biz_ses_closing_balance` | Currency | (4, 6) | Code: `MYR`, precision: 2, read-only (deferred to Order 3) |
| Closing Notes | `biz_ses_closing_notes` | Text | (4, 6) | Read-only (deferred to Order 3) |
| Closing Difference | `biz_ses_closing_difference` | Currency | (5, 6) | Code: `MYR`, precision: 2, read-only (deferred to Order 3) |

---

### Component 4: Custom Actions & Workflows

#### 1. POS Config Custom Action: "Open Session"
- **Target Worksheet**: `POS Configs`
- **Button Name**: `Open Session`
- **Type**: `triggerWorkflow`
- **Color**: `#2D46C4`
- **Workflow (`WF_POS_OpenSession`)**:
  - **Queue Mode**: Sequential / Single-queue execution.
  - **Step 1 - Existing Session Query**: Search `Sessions` where `config_id == trigger.recordId` and `state in ['opening_control', 'opened', 'closing_control']`.
    - If found: Update `POS Config.current_session_id = found_session.id`, `has_active_session = True`, clear `last_validation_error`, notify cashier: *"Active session already exists. Reusing session [ID]."*, and exit (Idempotent).
  - **Step 2 - Rule Validation**:
    - **Check A (Method count)**: If `count(payment_method_ids) == 0`:
      - Set `last_validation_error = "Validation Error: You must have at least one payment method configured."`
      - Send error notification to user; terminate flow.
    - **Check B (Cash method count)**: Count payment methods where `type == 'Cash'`. If count > 1:
      - Set `last_validation_error = "Validation Error: You cannot assign multiple Cash payment methods to the same POS Shop."`
      - Send error notification to user; terminate flow.
    - **Check C (Cash method uniqueness)**: For the selected cash method, verify it is not linked to any other active POS Config. If already used elsewhere:
      - Set `last_validation_error = "Validation Error: This cash payment method is already used in another Point of Sale."`
      - Send error notification to user; terminate flow.
    - **Check D (Journal type match)**: Verify Cash methods link to Cash journals and Bank methods link to Bank journals. If mismatched:
      - Set `last_validation_error = "Validation Error: Cash methods require a cash journal; bank methods require a bank journal."`
      - Send error notification to user; terminate flow.
  - **Step 3 - Session Creation**:
    - Compute `cash_control = (count of Cash methods > 0)`.
    - Create record in `Sessions`:
      - `config_id` = `trigger.recordId`
      - `user_id` = `trigger.operator`
      - `state` = `'opening_control'`
    - Update `POS Config`:
      - `current_session_id` = new session ID
      - `has_active_session` = `True`
      - `cash_control` = computed value
      - `last_validation_error` = `""` (cleared)

#### 2. Session Custom Action: "Confirm Opening"
- **Target Worksheet**: `Sessions`
- **Button Name**: `Confirm Opening`
- **Type**: `updateCurrentRecord`
- **Color**: `#00C345`
- **Enable Filter**: `state == 'opening_control'`
- **Dialog Inputs**:
  - `Opening Cash Counted` (`biz_ses_opening_balance`) (Required if related POS Config has `cash_control == True`)
  - `Opening Notes` (`biz_ses_opening_notes`) (Optional)
- **Lifecycle Transition**:
  - Sets `state = 'opened'` (`In Progress`).
  - Sets `start_at = now()` (if not already set; preserves original if re-confirmed).

---

## Verification Plan

### Test Isolation with Sample Data
All test records will be prefixed with `[SAMPLE]` and created solely within the new worksheets (plus existing read-only references).

1. **POS Payment Methods**:
   - `[SAMPLE] Bank Terminal`: Type `Bank`, Journal: `Bank` (`BNK1`).
   - `[SAMPLE] Cash Drawer 1`: Type `Cash`, Journal: `Bank` (used for negative journal type test).
   - `[SAMPLE] Cash Drawer 2`: Type `Cash`.
2. **Acceptance Test Matrix (11 Checks)**:
   - **Check 1**: Valid Bank-only config opens session in `Opening Control` -> click `Confirm Opening` -> moves to `In Progress` without cash prompt.
   - **Check 2**: Config with no payment methods rejected upon clicking `Open Session`.
   - **Check 3**: Config with two Cash methods rejected upon clicking `Open Session`.
   - **Check 4**: Dedicated Cash method attached to two configs is blocked from opening the second config.
   - **Check 5**: Cash method with Bank journal is blocked with journal type mismatch message.
   - **Check 6**: Company scope alignment verified (`NOCOLY SDN. BHD.`).
   - **Check 7**: Re-clicking `Open Session` reuses the active session without creating a duplicate.
   - **Check 8**: Repeated opening confirmation preserves original timestamp and opening cash amount.
   - **Check 9**: Bank-only session has empty opening cash amount (`opening_balance` is null).
   - **Check 10**: Form permissions verify `state` cannot be directly switched to `Closed & Posted`.
   - **Check 11**: Sequential queue execution and idempotency guard documented as the HAP concurrency boundary.

---

### Non-Interference Guarantee
- `Payment Methods` (`6ad986c3cf181d9d86338f55`): 0 modifications.
- `Journals` (`6aa8f5191204328eb1af162a`): 0 modifications.
- `Companies` (`6ad980d7021d1ae0606cc6d8`): 0 modifications.
- `Chart of Accounts` (`6aaa92ae805aef70328667da`): 0 modifications.
