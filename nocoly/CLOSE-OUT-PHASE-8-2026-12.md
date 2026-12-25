# Close-out — Phase 8, Finance (15 Dec 2026)

The owner's brief of 15 Dec 2026 (11:18 AM): build all of Phase 8 in EMS (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org
Nocoly) — **Expenses, Bank Statements and Bank Reconciliation** — from Odoo's 19.0 source, one module at a time, each
tested before the next. Built 15 Dec 2026, 11:20–15:00 app time, through the Nocoly MCP and hap-cli. **Everything was
tested through the API only; nothing was checked in a browser.** Invoicing's existing workflows were called from
sub-process steps and never edited. Nothing was deleted; no role, member or permission was touched; no message, e-mail or
e-invoice was sent.

The app went from **144 worksheets · 535 workflows (509 published, 26 closed)** to **148 worksheets · 562 workflows (535
published, 27 closed)** — recounted live with `get_app_info` and `get_workflow_list` at 14:58 app time. Phase 8 added 4
worksheets and 26 workflows (Expenses 16, Bank Statements 4, Bank Reconciliation 6); the 562nd, *Inventory Sub - refresh
a posted line's stock balance* `6b20e303a418ccd6c09fda10`, was made at 14:49 by another administrator. The closed one of
Phase 8's is its own unused copy, *ZZ obsolete – Expenses Sub - unused copy*.

## Done

| Module | Built | Tests | Hand-off |
|---|---|---|---|
| **Expenses** | Section **Expenses** `6b20b4961d1b1d1d415e5636`; worksheet **Expenses** `6b20b4bb050e3b2a11d0f8e8` (19.0 has no expense report); buttons Submit, Approve, Post Journal Entries (asks first), Refuse (asks first), Reset; views All, To Approve, To Post, To Reimburse, By Status; Products' view *Expense Categories* `6b20b5166833155b66a66477`. Appended: Employees **Expense Approver** `6b20b4f5e65be97d2483ac76`, Products **Expenses** `6b20b4fc6833155b66a66470`. 16 workflows, 15 published (ids in 37 §3) | 31 — 29 pass, 2 failed and fixed | [`worksheets/37-expenses.md`](worksheets/37-expenses.md) |
| **Bank Statements** | At the foot of **Invoicing**: **Bank Statements** `6b20c87a050e3b2a11d0fd2d` (Starting Balance from the previous statement of the journal, Computed Balance, Is Complete, Is Valid, Odoo's two problem messages) and **Bank Transactions** `6b20c896a62994a5e39a7940` (each makes its journal entry — bank line and suspense line — posted by Invoicing's *Confirm one document*; an edit follows into the entry unless reconciled; a deletion cancels it). Views With a Problem, To Reconcile, Needs Attention. 4 workflows, all published (ids in 38 §3) | 17 — all pass after 3 fixes | [`worksheets/38-bank-statements.md`](worksheets/38-bank-statements.md) |
| **Bank Reconciliation** | At the foot of **Invoicing**: **Bank Reconciliation Lines** `6b20d3f1a62994a5e39a7af2` (one per document, payment or write-off a transaction pays). On Bank Transactions: the lines list, **Has Matches** `6b20d416050e3b2a11d0ff1d`, buttons **Validate** `6b20d6d96833155b66a66d18` and **Unreconcile** `6b20d6d96833155b66a66d1a` (asks first). Documents matched through Invoicing's own *Match a document*, so Payment Status follows; payments matched directly; write-offs to a chosen account; Unreconcile takes matches off without deleting them. The owner's **Reconciliations** is Odoo's partial reconcile, re-used as it is; a Matching # without `P` stands for the full reconcile. 6 workflows, all published (ids in 39 §3) | 25 — all pass after 3 fixes; one shows a difference that comes from Invoicing's Match (decision 8) | [`worksheets/39-bank-reconciliation.md`](worksheets/39-bank-reconciliation.md) |

**Changed on existing worksheets: two appended controls only** — Employees 44 → 45, Products 38 → 39. Every other
worksheet these modules touch (Contacts, Journals, Invoices, Invoice Lines, Journal Items, Payments, Payment Method Lines,
Reconciliations, Chart of Accounts, Taxes, Product Variants) kept every control, proved by comparing every key of every
control before and after each module. **No existing workflow was edited.** One workflow of this run's own was changed
after it was published: Bank Transactions' *a transaction keeps its journal entry* also treats a transaction with matches
as reconciled (39 §3).

**Phase 8 is built.** Phases 9–11 are not started. The plan pages and the Expansion Map say so:
[English](https://claude.ai/artifact/4nVCuuiwYdskSqNe4JwK8E) `1797318472-3253` ·
[Chinese](https://claude.ai/artifact/LqHorcQ9MVhgEnuQ8Fyqur) `1797318473-3c28` ·
[Expansion Map](https://claude.ai/artifact/M5eX6JHpiWgznmXsMKxTrG) `1797318493-6e7c`.

## Decisions for me

1. **Done 21 Dec 2026 (round 2, on the user's word):** roles Expenses - Team Approver, All Approver and Administrator, and Employee's own expenses (`worksheets/40-module-roles.md`). **Who submits, approves and posts expenses, and who belongs in each.** Today anyone who can edit Expenses sees the
   buttons on the right statuses; Approve refuses only one's own expense. Odoo 19.0 has three groups (`hr_expense`:
   Team Approver, All Approver, Administrator), and posting needs accounting rights. Options: (a) roles *Expense User*
   (own expenses: add, edit while Draft, Submit), *Expense Approver* (approve the expenses of the employees whose Expense
   Approver they are — a button condition on that field) and posting by the existing **Accountant** and **Accounting
   Administrator** roles (Post Journal Entries shown to them only); (b) keep HAP's defaults. **Recommend (a)**; the four
   accounting roles still have no members, so name the people too.
2. **Done 21 Dec 2026 (round 2, on the user's word):** the four accounting roles reach the three bank worksheets (`40-module-roles.md`). **Who reconciles the bank.** Bank Statements, Bank Transactions and Bank Reconciliation Lines are at HAP's defaults.
   Options: (a) add them to **Accountant** and **Accounting Administrator** (read, edit all, add), read-only for
   **Accounting Read-only**, none for **Invoicing**; Unreconcile for Accounting Administrator only; (b) keep defaults.
   **Recommend (a)**, with the members you choose.
3. **The expense journal and accounts.** An employee-paid expense posts to the first active Purchases journal (**BILL**);
   its account comes from the category (the TEST categories use 660600 Travel & Transportation Costs). No purchase tax in
   the app has a Tax Account, so tax lines go to the expense account, as Odoo does then. Options: (a) keep BILL, and set a
   tax account on the purchase taxes so input tax is booked apart; (b) a separate Expenses journal of type Purchase
   (Odoo's company expense journal) for its own numbering. **Recommend (a)**; the tax accounts are Invoicing's data, so
   their owner should set them.
4. **The real bank journals and their opening balances.** Only **Bank** (BNK1: 210100 Cash At Bank, suspense 210400) exists.
   Options: (a) one journal per real bank account, each with its own default and suspense account, then the first real
   statement of each with the bank's balance on that day as Starting Balance; (b) all banks in BNK1. **Recommend (a)**,
   after the TEST statements and transactions are deleted (decision 15): a new statement takes the latest statement of its
   journal as the one before it.
5. **Done 21 Dec 2026 (round 2, on the user's word):** placed as recommended; Products' Expenses was already there (`TEST-RUN-2026-12.md` › *Round 2*). **Where the new controls go on the forms.** Appended controls wait at row 9999: Employees *Expense Approver* (beside
   Manager), Products *Expenses* (beside Purchase), Bank Transactions' *Bank Reconciliation Lines* list (under Journal
   Entry) and *Has Matches* (beside Is Reconciled), Bank Reconciliation Lines' *Matching Number* (beside Journal Item).
   **Recommend** those places; it is a drag in the form designer.
6. **Kept as recommended (user, 21 Dec 2026).** **Unreconcile: take off or delete.** Unreconcile sets a match to Amount 0 with a note and keeps it; Invoicing's own
   *Unreconcile* on a document deletes. Options: (a) keep it (an audit trail; 3 such TEST records today); (b) approve
   deleting, and the workflow is changed to delete as Odoo does. **Recommend (a)**.
7. **Kept as recommended (user, 21 Dec 2026).** **A full-reconcile record.** Not built: a Matching # without `P` stands for it. Options: (a) keep it so; (b) a *Full
   Reconciles* worksheet, which needs Invoicing's *Match a document* to write it — a change to another administrator's
   workflow. **Recommend (a)**.
8. **Payment Status after a bank match** — from Invoicing's Match, not from this build. A vendor credit note settled by a
   bank transaction reads **Reversed** (Odoo 19: Paid, `account_move.py:1250-1330`), and a bank match sets no *Last
   Payment Date*. Options: (a) ask Match's owner to treat an entry made by a bank transaction like a payment; (b) leave
   it. **Recommend (a)**; this run may not edit it.
9. **Amount Due on payment and bank entries.** Invoicing computes Amount Due = Total − Amount Paid on every entry, so a
   payment's entry shows −100 and a transaction with a write-off 0.50. Options: (a) ask its owner to show Amount Due on
   invoices, bills and receipts only; (b) leave it. **Recommend (a)**.
10. **Done 21 Dec 2026 (round 2, on the user's word):** option (a), rule *Amount, partner and journal are fixed once reconciled*, checked in a browser. **A reconciled transaction's amount can still be edited.** The entry is left alone and a message says so, but the
    new amount is stored; Odoo refuses (`account_move_line.py:1567-1572`). Options: (a) a form rule making Amount,
    Partner and Journal read-only while Is Reconciled or Has Matches is ticked (a new rule on a Phase 8 worksheet; a
    browser must check it); (b) leave the message. **Recommend (a)**.
11. **Done 21 Dec 2026 (round 2, on the user's word):** option (a): Document — posted, Not Paid or Partially Paid; Payment — posted; checked in a browser. **Filters on the Document and Payment pickers.** They list every invoice and payment; a line for a settled one says
    so and Validate refuses it. Options: (a) filter Document to posted documents not yet Paid, and Payment to posted
    payments; (b) leave. **Recommend (a)**, checked in a browser.
12. **Kept as recommended (user, 21 Dec 2026).** **Reconcile models** (Odoo's rules that pre-fill a write-off, e.g. bank fees) are not built. **Recommend** waiting until
    real statements show which differences repeat.
13. **Customer invoices in reconciliation were not tested**, because posting one sends it to MyInvois. The same matching
    path ran with vendor bills and a vendor credit note. Options: (a) accept that, and watch the first real customer
    receipt; (b) test in a copy of the app without MyInvois. **Recommend (a)**.
14. **Kept as recommended (user, 21 Dec 2026).** **Expenses that follow Invoicing.** Invoicing's posting and matching workflows start no other workflow, so an expense
    follows its payment within a minute (a workflow on Payments) or at the hourly run; bank reconciliation updates its
    expenses itself. Options: (a) ask *Match a document*'s owner to let it start the expense workflow; (b) keep the
    minute and hourly runs. **Recommend (b)** unless people see the delay. Also open from 37 §6: no analytic lines from
    expenses, no default Payment Method, a draft entry left in Invoices after Reset. **Recommend** analytic lines when
    Project costs are wanted; the others as they are.
15. **Done 21 Dec 2026 (round 2, on the user's word):** the two hidden controls deleted; the TEST records **kept** ("测试数据 不需要删"); the unused copy had gone on 18 Dec. **Delete the TEST records below**, and the unused pieces: *ZZ obsolete – Account key* on Bank Reconciliation Lines
    (`6b20dc94a62994a5e39a7d1d`, hidden), Bank Transactions' hidden *Date day* (`6b20c8976833155b66a66887`), the closed
    *ZZ obsolete – Expenses Sub - unused copy* (`6b20c1789f49f7a967071b75`). The TEST documents took real sequence numbers
    (BILL/2026/00004–00011, RBILL/2026/00001, BNK1/2026/00001–00015, PBNK1/2026/00012–00013); deleting leaves gaps.
    Options: (a) delete and accept the gaps; (b) keep them, cancelled. **Recommend (a)** before any real bank statement
    or expense is entered.
16. **Browser checks** — none was done. Expenses: the form, a category filling it, each button on its status, the
    *Message* after a refused press, the views. Bank Statements: the form's balances and problem message, the Journal
    filter, the Statement lines list. Bank Transactions: the lines list, adding a line (Kind, Document, Payment, Account),
    Validate and Unreconcile (its question), the views. Every new control's place (decision 5).

## TEST records to delete

**Kept (user, 21 Dec 2026: "测试数据 不需要删").** The test data stays in the app; nothing listed below is deleted, and the steps that delete it are not run.

All in EMS, all made 15 Dec 2026. Delete the lines before their transactions, transactions before statements, and the
entries through Invoicing's own cancel and delete paths, so Journal Items and Reconciliations go with them.

| Worksheet | Records |
|---|---|
| **Expenses** | TEST E1 Taxi to client `15cc0f0d-d080-4b16-b120-995d22ccd356` · TEST E2 Hotel paid by company card `af642178-1951-4d32-8384-fcee83f70c0e` · TEST E3 Mileage to the site `8e56edf5-c275-4259-96ca-e70d0f0602ea` · TEST E4 Manager's own lunch `7cadb0cb-23f7-46f4-80d1-4de2e79a190f` |
| Employees | TEST Expense 37 - Mona (manager) `40946366-29e9-490e-a676-55ddf1684a1c` · TEST Expense 37 - Ivan `d47537fa-7115-4892-93e2-b594c46060ec` |
| Contacts | TEST Expense 37 - Ivan `b784ec67-8e00-408b-b6c0-92214bfbc061` (partner of every TEST bill, payment and transaction) |
| Products (and their variants) | TEST Expense 37 - Travel `cb9f86e0-3a4e-48cc-bc38-6e56edc52e15` · - Mileage `97c1f480-c1dc-4c0e-8957-d39db13e6435` · - Combo `fd0f59c3-d354-4751-8b5e-8cf1e8de65e6` |
| **Bank Reconciliation Lines** (15) | `859e448b-e5b1-4a93-a4dc-2a3783a71d3f` · `ace6008b-680f-4722-9a64-42924b1ba1ec` · `39064e72-9f9d-46e9-b061-becf0a1cb1aa` · `1e5b0a88-d254-4dd7-add6-1475c2ee0322` · `f4665f04-79c9-4322-9306-dc9e044ad43e` · `f8241d87-ae57-4640-ac55-4c65def100db` · `ff2830b8-7a17-42e3-af27-3d7f06d7dbde` · `56bcc047-48cc-45b1-9db3-be2d99cdd75b` · `dffca015-956c-4970-962d-3aff283b0713` · `5c81b6ea-3aba-44aa-a45e-565445f0180c` · `f1300270-0ba1-40a3-956d-87caafc90132` · `e25be722-6741-4ce6-bd5d-e481c84d7483` · `5be57876-0c4a-494f-8542-86db56f453fa` · `e0fa5885-14e2-4600-ae77-4a95b4c93729` · `82172282-0f0d-444b-a68d-59adf2287ff1` |
| **Bank Transactions** (16) | TEST Tx 1 `717c180a-32a0-46c8-a0ac-2f470fa224e5` · Tx 2 `652ae48c-32d1-4cdc-a8ea-0a0a0d59fc81` · Tx 3 `82b6f51f-3921-46a1-8a0c-9869f8d67db6` · Tx 4 `43306ca3-d120-48dd-83f2-fd04f8727a47` · TEST R1 `ebd64178-92d1-4226-8c15-33d571926b83` · R2 `8ae1bffd-32d9-46e2-9527-df5afe91d08a` · R3 `fd7c2b54-a2e1-4f95-b9ad-dd94e1bf8d4a` · R4 `37f70f52-3677-4a6d-9c85-e7204b4076a9` · R5 `7231bbf0-e6d9-467d-90e6-bb30344d2e7c` · R6 `2ae25001-b5d5-415c-bdbc-b90a8e2a9e97` · R8a `7d27392d-7e2c-40b0-ba02-fc3025ffda42` · R8b `043d5e62-b363-459e-a083-eadc2593d8c7` · R8c `d3d5f1a5-bde4-45ed-aed5-1306c2b368ee` · R8e `c331642f-38bf-46dc-9a27-51a0cfce82ae` · R8g `505f6556-17b2-488a-9c5e-e961d811cc9c` · R11 `08b09684-8a99-4824-ab3c-2a2100593295` |
| **Bank Statements** (3) | TEST St A `66a43f83-4d70-4ac0-97d7-64df631c6153` · TEST St B `6cdbfa5c-99ac-48db-872c-a48d7334b104` · TEST St C `12696dcb-5808-4163-b693-9f63f1d88f9c` |
| **Invoices — expense receipts and entries** | BILL/2026/00004 `ab9ef4a5-14a8-4e81-817a-14d0e72d1d3c` · BILL/2026/00005 (cancelled) `457e7584-2cc7-4fc7-8000-951523275c99` · BILL/2026/00006 `8927690e-fbcb-4b5b-968b-cde26afdaa04` · BNK1/2026/00001 `d55fe409-6757-4632-ba75-48a37da2f93a` |
| **Invoices — bank transaction entries** | BNK1/2026/00002 `80d9ac97-6aa1-447c-ad31-52b6eb83b971` · 00003 `d71e850a-10bc-4602-99c6-218e8185ac9c` · 00004 `1d1572a0-b3dc-4abd-a8cf-7f057ebca06a` · 00005 `e5f3b2c0-aad2-4a03-865f-c5008ff38168` · 00006 `4b2e1581-a082-4f1f-9313-2385ecf2d7bd` · 00007 `1b3fa9e2-1378-433c-9564-fc47e170c903` · 00008 `e0a8f458-69e8-48c5-a4ef-71e38e97c6e3` · 00009 `09c5d980-95c6-4768-bc03-5e3bb1ff97f9` · 00010 `10661167-73f8-4b19-ace2-36099d532f00` · 00011 `4254b2b9-2191-4656-aa86-97de3076a21e` · 00012 `116427aa-1a5f-4923-a59c-c569987c50a4` · 00013 `cf377f81-ea45-4861-856d-911a32efaba1` · 00014 `6ca6ee3b-1fb5-42a6-9bd7-ee082b17f8a0` · 00015 `773153c0-a7d0-496f-82ae-92921d53bebb` |
| **Invoices — bills for reconciliation** | BILL/2026/00007 `817c2cda-c4df-4b6b-9ea9-07342052aa4b` · 00008 `06faa0ba-d7ef-4a86-a1f4-abf882ebc943` · 00009 `26e498ac-f80d-4b03-8363-2ae44032da64` · 00010 `3ba7fde8-15d7-47c1-a3ab-344563c4055c` · 00011 `6c53c54b-fd92-41fe-989c-7ff988783032` · RBILL/2026/00001 `06a6ba21-9dbe-48f3-8711-da03f5fe76c9` |
| Invoice Lines | of the receipts and bills above; for the reconciliation bills `e2ddd835-b620-4b1a-8632-c4b343d37564` · `15f13708-815a-4105-95a7-6c6e0659e8dc` · `565af5a8-a299-4b46-ade5-602c6510af3f` · `45376779-67c4-419e-9b5e-423956b1916a` · `0aaac040-8763-4ab5-90d8-ee7f4c4b719a` · `78518390-d931-4718-bdb9-2250ede98219` |
| **Payments** | PBNK1/2026/00012 `4d3c3e45-fea1-4a16-9d2e-d67a42dea1bc` · PBNK1/2026/00013 `6fd99c75-3c09-4112-b8be-e86acb9aa926`, with their entries |
| **Reconciliations** | the matches of the TEST receipts and payments (Expenses), and #93–#103: `1485afe9-9e8f-46f4-8c9a-cd3b0c9551ad` · `91fdea71-6e9e-4d3e-b939-adc740e6c21d` · `973a06a7-b31c-4099-93d7-f8b8c4dd20df` · `3a4c0485-613b-4370-a35a-4ffd82bced1f` · `095dc3e9-88f8-4f0a-ad08-973f287f00c5` · `83c8a07a-5583-4a77-b03a-4b18b4fca9d6` · `5cd026eb-e5a0-45b7-af85-ac333ab1ec87` · `e67c03fa-f1e0-46aa-ac52-073251fab772` · `980884e7-14d7-4a22-981d-084c77e6713e` · `c3644ba9-6ce4-4f84-beea-557346e72391` · `55d3ed50-8156-42ae-b8bd-d25d67611b79` |
| Journal Items | every item of the entries above (read them from each entry's Items) |

## Per module

| Module | Built | Tested (API) | Failed | Not built | Waiting for me |
|---|---|---|---|---|---|
| **Expenses** | 1 worksheet, 5 buttons, 16 workflows (15 published), 5 views + 1 on Products, 2 appended controls | 31: 29 pass, 2 failed and fixed | none open | expense report (not in 19.0), the post wizard, a Payments record for company-paid, analytic lines, Payment Method default, duplicate detection | 1, 3, 5, 14, 15, 16 |
| **Bank Statements** | 2 worksheets, 4 workflows, 5 views | 17: all pass after 3 fixes; deleting a transaction not run (not approved) | none open | foreign currency, a running balance per line, lines between statements, online bank sync | 2, 4, 5, 15, 16 |
| **Bank Reconciliation** | 1 worksheet, 2 buttons, 6 workflows, 1 view, 2 controls on Bank Transactions | 25: all pass after 3 fixes; customer invoices not run (MyInvois) | none open; 1 difference from Invoicing's Match | the widget's suggestions, reconcile models, a full-reconcile record, picker filters, refusing an edit of a reconciled amount | 2, 5–13, 15, 16 |
