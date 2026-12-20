# 39 · Bank Reconciliation — requirements, build and tests

| | |
|---|---|
| Odoo models | `account.partial.reconcile` (a match between two journal items) · `account.full.reconcile` (a set of matches that settles its items in full) · the bank reconciliation of `account.bank.statement.line` (Bank Transactions) |
| Odoo menus | Accounting › Bank journal › **Reconcile** (the bank reconciliation widget) · a document's **Payments** smart line · Journal Items › **Matching** |
| Reference | **[19.0]** the source only: `addons/account/models/account_bank_statement_line.py` (870 lines), `account_move_line.py`, `account_partial_reconcile.py` (751 lines), `account_full_reconcile.py` (60 lines), `account_payment.py`, `account_move.py`. **The reconciliation widget is not in 19.0 community** — it is the enterprise `account_accountant` (`bank.rec.widget`), so its screens are not a reference here; what it does to the books is, through the community methods it calls. **[tenant]** `reference/odoo-19.4/account.move.line.md` (`matching_number`, `full_reconcile_id`) |
| Status | **Built and tested through the API on 15 Dec 2026** — 25 tests, all pass after 3 fixes found on the way (§5); one pass shows a difference that comes from Invoicing's own matching (test 24). **Not UI-verified** |
| Live | App **EMS**, section **Invoicing** `6aa8f3ecbf00c316381dbbe8`, one new worksheet at its foot, two buttons on Bank Transactions |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026 |

---

## 0 · What the app already had (re-read live on 15 Dec 2026)

**Reconciliations** `6b15fabc6833155b66a41c8a` (Invoicing, built in the browser by another administrator) **is Odoo's
partial reconcile**: one record per match between a debit and a credit journal item. 23 controls: Name, Number
(auto-number), **Debit Move** and **Credit Move** (→ Journal Items), **Amount**, Max Date of Matched Lines, **Journal
Entries** (→ Invoices, multiple), Account, Partner, Debit key, Credit key, Debit entry key, Credit entry key, Debit
origin, Credit origin, Debit date, Credit date, **Matching #**, hidden Description and Attachment, and three lookups
(Debit due date, Credit due date, Account type). It held 25 records at the end of Phase 7 and **38** after these tests
(11 of them TEST, §8).

**There is no full-reconcile worksheet.** Invoicing writes the full reconcile's number on each Journal Item instead:
**Matching #** is a plain number when the items are settled in full and **`P<number>`** while something is left
(Odoo's own convention, `account_move_line.py:305` and `:1615-1630`).

**Invoicing's matching**, called here and never edited:

| Workflow | Id | What it does |
|---|---|---|
| Invoicing Sub - **Match a document** | `6b16255b9f49f7a967bc502a` | Parameters *with* (a journal entry), *item* (the document's open item), *mode* `match` or `follow`. `match` writes a Reconciliation between the item and the open item of *with* on the same account, the Matching # on both items, their residuals, and the document's **Payment Status**, **Amount Paid** (a roll-up of Reconciliations) and **Amount Due**. `follow` recomputes the same after a match is taken off |
| **Unreconcile** (a button on Invoices) | `6b1631c0406cffbe8ae09f6a` | **deletes** the document's Reconciliations, then calls Match in `follow` mode |
| **Book one document** · **Confirm one document** · **A journal entry's Total** | see `LIVE-STATE.md` › *Invoices in detail* | post a document; recompute an entry's total |

Match **cannot match a payment's item**: it looks for the document's Payment Term line, and a payment's entry has
lines of display *Product*. Payments are therefore matched by this module itself (§3, W4).

## 1 · What Odoo does [19.0]

| Odoo | Where (`account/models/`) | What it does |
|---|---|---|
| A statement line's entry | `account_bank_statement_line.py:653-708`, `:710-760` (`_seek_for_lines`) | three kinds of line: the **liquidity** line (the bank account), the **suspense** line (what is not yet explained) and the **other** lines (what has been matched or written off) |
| Is Reconciled | `:291-318` | reconciled when nothing is left on the suspense line |
| What may be matched | `:528-553` (`_get_default_amls_matching_domain`) | posted journal items on reconcilable accounts, not reconciled yet, not of this statement line; a payment's receivable or payable item is left out (its bank-side item is matched instead). The domain has no partner condition: the widget suggests the line's partner first but any item may be chosen |
| Reconciling | the widget, then `account_move_line.py:3179` (`reconcile`) → `:2858` (`_reconcile_plan_with_sync`) | the suspense line is replaced by one counterpart line per matched item (and one per write-off, on the account chosen); each counterpart is reconciled with its item — one **partial reconcile** per pair (`account_partial_reconcile.py:15-64`: Debit Move, Credit Move, Amount, Max Date) |
| Partial payment | the widget | a matched item larger than what is left on the line is paid **in part**; its residual stays open |
| Full reconcile | `account_move_line.py:2985-3003`, `account_full_reconcile.py` | when every item in a group is settled, one `account.full.reconcile` links its partials and items; the items' **Matching #** becomes its number (no `P`) |
| The document's payment state | `account_move.py:1250-1330` (`_compute_payment_state`) | **Paid** when settled by a payment *or a statement line* (`has_st_line`); **Partially Paid** while something is left; **Reversed** only when settled by its opposite document alone (a bill by a vendor credit note) |
| A payment's state | `account_payment.py:36-48`, `:455-500` | *In Process* until its outstanding line is matched; a payment booked straight to the bank account counts as matched already (*Paid*) |
| Undo | `account_bank_statement_line.py:484-500` (`action_undo_reconciliation`) | `remove_move_reconcile` (`account_move_line.py:3183`) **deletes** the partials (and any full reconcile, `account_partial_reconcile.py:105`), the counterpart lines are dropped and the entry goes back to its liquidity and suspense lines |
| Editing a reconciled line | `account_bank_statement_line.py:821-860` → `account_move_line.py:1567-1572` | the edit rewrites the entry, which is refused on matched items: *"You cannot do this modification on a reconciled journal entry … you must unreconcile first."* |

## 2 · Fields

`*` required. Every id is in `build/ids.json` under `Bank Reconciliation Lines: <label>` and `Bank Transactions: <label>`.

| Worksheet | Id | Fields |
|---|---|---|
| **Bank Reconciliation Lines** (`bank_rec_widget_line`, new) — one record per document, payment or write-off a transaction pays | `6b20d3f1a62994a5e39a7af2` | Label (title; filled from the document or payment) · *Transaction (→ Bank Transactions, two-way) · *Kind (Document · Payment · Write-off) · Status (To Apply, the default · Applied; read-only) · Document (→ Invoices) · Payment (→ Payments) · Account (→ Chart of Accounts; chosen for a write-off, filled otherwise) · Partner (→ Contacts, read-only) · Amount (empty = what is open, or for a write-off what is left) · Open Amount (read-only) · Journal Item (→ Journal Items, read-only: the counterpart booked) · Matched Item (→ Journal Items, read-only: the open item paid) · Message (read-only) · Matching Number (lookup through Journal Item, read-only) · hidden: Open Balance (the open item's signed residual) · *ZZ obsolete – Account key* (hidden, unused, §7) |
| **Bank Transactions** (Phase 8, `38-bank-statements.md`) — two controls appended | `6b20c896a62994a5e39a7940` | **Bank Reconciliation Lines** (the reverse list) · **Has Matches** (checkbox, read-only: something on this transaction is matched) |

**Placement is the owner's**: the lines list, Has Matches and Matching Number were added at **row 9999** (`append_controls`
places nothing). Intended place: the list under *Journal Entry* on the transaction's form, Has Matches beside *Is
Reconciled*, Matching Number beside *Journal Item*.

**No control was added to an existing worksheet in this module.** Proof (every key of every control, snapshot before
the module at 13:36 app time against 15:05): Reconciliations 23 → 23, Journal Items 34 → 34, Invoices 134 → 134,
Invoice Lines 46 → 46, Payments 23 → 23, Chart of Accounts 22 → 22, Journals 28 → 28 — nothing added, nothing changed.
Contacts 61 → 61; *Account Payable* differs only in `defsource` (it embeds its default record, 440100, as it now
stands), as recorded in `37-expenses.md` §2.

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Bank Reconciliation Lines: a line reads what it pays** | `6b20d48f90d7fabe8029837c` | When a line is added, or its Kind, Document, Payment or Transaction changes, and it is not Applied: calls W1 |
| Bank Reconciliation Lines Sub - **A line reads what it pays** (W1) | `6b20d4c890d7fabe80298579` | **Document**: its first open receivable or payable item → Open Amount, Open Balance, Matched Item, Account, Partner, Label (the document's number); a posted document with nothing open → *"Nothing is left to pay on this document."* **Payment**: its bank-side item (the payment entry's item on the journal's Default Account) → the same; a payment with no journal entry, or nothing open, says so. **Write-off**: takes the transaction's partner. **Nothing chosen**: *"Choose the document or payment this line pays."* |
| **Bank Transactions: Validate** (button) | `6b20d6d9663670b2ce527c24` | No journal entry → *"This transaction has no journal entry yet. Choose its journal first."*; reconciled already → *"This transaction is already reconciled. Press Unreconcile to change it."* Otherwise: each To Apply line reads what it pays again (W1), then a code step **plans** the reconciliation (below), and on success each line is applied (W4), the suspense line takes what is left and the transaction's Residual Amount, Is Reconciled and Has Matches follow. Any error goes to the transaction's Message and nothing is written |
| Bank Reconciliation Lines Sub - **Apply one line** (W4) | `6b20d83fa418ccd6c09dde0e` | Books the line in the transaction's own journal entry — a counterpart item (sequence 30 for a document or payment, 40 for a write-off) on the line's account, for the planned amount, or re-uses the item an undone match left — then sets the line Applied. **Document**: calls Invoicing's **Match a document** (*with* = the transaction's entry, *item* = the Matched Item), then every expense booked by that document follows its entry (`37-expenses.md`). **Payment**: writes the Reconciliation itself (Debit/Credit Move, Amount, Journal Entries, Account, Partner, the keys and dates) and gives its number to both items and the Reconciliation. **Write-off**: nothing more |
| **Bank Transactions: Unreconcile** (button, asks first) | `6b20d6d9c8c231551045992d` | Only when Has Matches is ticked. Each Applied line is undone (W6); the suspense line takes the whole amount again; Residual Amount = Amount, Is Reconciled and Has Matches unticked |
| Bank Reconciliation Lines Sub - **Undo one line** (W6) | `6b20d8dea418ccd6c09e18e7` | Its counterpart item's matches are **taken off, not deleted**: each Reconciliation gets Amount 0, both moves emptied and the Description *"Undone by Unreconcile on a bank transaction."* (its number kept); the item books 0 and loses its number. **Document**: Match in `follow` mode recomputes the document, then its expenses follow. **Payment**: the payment's item loses its number and is open again. The line goes back to To Apply, keeping its amount and its item for the next Validate |

**The plan** (the code step in Validate; offline cases in §5): money out settles items with a credit left open (bills,
customer credit notes, payments sent); money in settles items with a debit left open (invoices, vendor credit notes,
payments received) — a line on the wrong side is refused.
**Typed amounts first** (each no more than what is open on its item); then lines without an amount take what is open on
theirs — **and, when no write-off line without an amount is left, no more than is left on the transaction, so the last
one is paid in part** (Odoo's partial payment); then a write-off without an amount takes what is left. More than the
transaction → refused. A write-off without an account → refused.

**Changed in my own Phase 8 workflow**: *Bank Transactions: a transaction keeps its journal entry*
`6b20cdc87550ca82e627ec4a` — its "already reconciled" path `6b20ce3f7550ca82e627eea7` now also holds when **Has
Matches** is ticked, so a matched transaction's entry is never rewritten.

Invoicing's workflows are **called, not changed**: Match a document from W4 (`6b20d85fa418ccd6c09e010a`) and W6
(`6b20d901a418ccd6c09e3b57`), sub-process steps with `executeType` 2 copied from the owner's own call in *Unreconcile*
(`6b163204406cffbe8ae0a8f7`); expenses follow through `37-expenses.md`'s sub-process (`6b20d86ba418ccd6c09e062a`,
`6b20d90890d7fabe8029db27`).

## 4 · Views and buttons

| Worksheet | Item | Id | Shows / does |
|---|---|---|---|
| Bank Reconciliation Lines | view All | `6b20d3f1a62994a5e39a7af6` | every line |
| Bank Transactions | button **Validate** | `6b20d6d96833155b66a66d18` | on every view; enabled when Journal Entry is not empty |
| Bank Transactions | button **Unreconcile** | `6b20d6d96833155b66a66d1a` | on every view; asks first; enabled when Has Matches is ticked |

The transaction's *To Reconcile* view (`38-bank-statements.md` §4) lists what is left to reconcile.

## 5 · Tests — 15 Dec 2026, through the API, 13:50–14:58 app time

All on TEST records, partner *TEST Expense 37 - Ivan*, journal **Bank** (BNK1); TEST vendor bills in **Purchases**
(BILL), each with one line on 660600 Travel & Transportation Costs, Tax Included, posted with Invoices' **Confirm**
button (`hap worksheet record run-action`). Buttons were pressed through the API (`record run-action`), each run then
read in the run history and every record read back with `record get`.

The plan code was first run **offline** in Node against 16 cases (full, typed part, two documents, empty write-off,
empty amount takes what is left, wrong direction, no lines, a line's message, another partner, a second Validate after a
partial, a write-off without an account, typed write-off, typed over, two documents with the second in part, a third
with nothing left, the account check as one JSON string): **16 of 16 pass**.

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | A Document line for BILL/2026/00007 (100) on R1 | Open Amount 100, Open Balance −100, Matched Item its payable item, Account 440100 Trade Payables, Partner, Label = the bill's number | **Pass** |
| 2 | **Full match** — R1 (−100), Validate | Bank entry BNK1/2026/00004: bank 210100 Cr 100, suspense 0, counterpart (seq 30) 440100 Dr 100, residual 0, **#93**; the bill's payable item #93, residual 0; bill **Paid**, Amount Due 0; transaction Residual 0, Is Reconciled, Has Matches; line Applied, Matching Number 93; Reconciliation *BNK1/2026/00004 – BILL/2026/00007* 100 | **Fail, fixed** — the plan step stopped with *他表字段配置异常 null* (it read relations as text, §7); then **Pass** |
| 3 | **Partial** — R2 (−80) for BILL/2026/00008 (200), no amount typed | the line takes 80; bill **Partially Paid**, Amount Due 120, **P94**; the transaction is reconciled | **Pass** |
| 4 | **One line for two bills** — R3 (−80) for BILL/2026/00009 (50) and 00010 (30) | both **Paid**, #95 and #96; transaction reconciled | **Pass** |
| 5 | **Write-off** — R4 (−100) for BILL/2026/00011 (99.50) and a Write-off line on 631300 Bank Charges, no amount | counterpart Dr 99.50 #97; write-off (seq 40) 631300 Dr 0.50; bill **Paid**; transaction reconciled | **Fail twice, fixed** — the account check read a lookup (not readable by a search step) and then used condition `7` (did not filter); with a search step on *Account empty* (`32`): **Pass** |
| 6 | **A payment** — R5 (−50) for TEST payment PBNK1/2026/00012 | W1 finds the payment's bank-side item (210100, open −50); Validate books 210100 Dr 50 (seq 30), writes Reconciliation #98; the payment's item residual 0, #98 | **Pass** |
| 7 | **An expense to reimburse** — R6 (−60) for TEST Expense E3's receipt BILL/2026/00006 | the receipt **Paid** #99; **E3 goes to Paid**, residual 0 | **Pass** |
| 8 | **Unreconcile** R2 | bill back to **Not Paid**, Amount Due 200; suspense back to Dr 80; counterpart 0, number cleared; Reconciliation #94 detached (Amount 0, the Description, number kept); transaction Residual −80, not reconciled, Has Matches unticked; line To Apply, keeps 80 and its item | **Pass** |
| 9 | Validate R2 again | the same counterpart item re-used; bill **Partially Paid** again, **P100** | **Pass** |
| 10 | Unreconcile R5 (payment) | the payment's item open again (−50), number cleared | **Pass** |
| 11 | Unreconcile R4 (write-off) | both counterparts 0; bill **Not Paid** | **Pass** |
| 12 | Validate R5 and R4 again | #101 and #102; bill **Paid** | **Pass** |
| 13 | Validate R8a with no lines | *"Add the lines this transaction pays, then press Validate."* | **Pass** |
| 14 | R8b: 150 typed on BILL/2026/00008 (120 open) | *"BILL/2026/00008: the amount is more than is left to pay on it (120.00)."* | **Pass** |
| 15 | R8c: a deposit (+30) for a bill | *"BILL/2026/00008 is not paid by money that comes in."* | **Pass** |
| 16 | R8e: a write-off without an account | *"Choose the account of the write-off line."* | **Pass** |
| 17 | R8g: 20 typed on a −10 transaction | *"The lines take 20.00, more than the 10.00 left on this transaction. Lower an amount or add a write-off."* | **Pass** |
| 18 | Validate R1 again | *"This transaction is already reconciled. Press Unreconcile to change it."* | **Pass** |
| 19 | Unreconcile on R8a (nothing matched) | refused by the button's condition | **Pass** |
| 20 | Edit reconciled R1's amount to −90 | the entry is not changed; *"This transaction is reconciled, so its journal entry was not changed. Undo the reconciliation first."* | **Pass, with a difference** — the amount itself is stored (Odoo refuses the edit). Set back to −100 |
| 21 | A line for BILL/2026/00007, already paid | *"Nothing is left to pay on this document."* | **Pass** |
| 22 | A Document line with nothing chosen | *"Choose the document or payment this line pays."* | **Pass** |
| 23 | Validate R8a with those two lines | *"BILL/2026/00007: Nothing is left to pay on this document."*, nothing written | **Pass** |
| 24 | **A deposit for a vendor credit note** — R11 (+40) for TEST RBILL/2026/00001 (40) | matched #103; transaction reconciled | **Pass, with a difference** — the credit note's Payment Status reads **Reversed**, where Odoo 19 reads Paid (`account_move.py:1250-1330` counts a statement line like a payment). It is Invoicing's Match that decides this (§6.6) |
| 25 | Reconciliations written | #93–#103, one per match, Debit/Credit Move, Amount, Journal Entries, Matching # | **Pass** |
| — | Customer invoices and customer credit notes | — | **Not run** — posting one starts MyInvois' *Send To MyInvois on Confirm*, and no e-invoice may be sent. The same Match path was run with vendor bills, which MyInvois does not watch |
| — | The forms, the lines list on a transaction, the buttons' places | — | **Not run** — needs a browser |

## 6 · Differences from Odoo

1. **There is no widget.** The user adds a *Bank Reconciliation Line* per document, payment or write-off on the
   transaction, then presses **Validate**. Odoo's suggestions, its search of open items and its reconcile models
   (`account.reconcile.model`) are not built.
2. **The Document and Payment pickers are not filtered**: they list every invoice and payment. A line for a document
   with nothing open says so, and Validate refuses it.
3. **Counterparts are booked in the transaction's own entry**, as Odoo does, but **the suspense line stays at 0**
   instead of being removed.
4. **Unreconcile detaches, it does not delete** (deleting was not approved): an undone Reconciliation stays with Amount 0
   and a Description; its number is kept. The counterpart item stays at 0 and is re-used by the next Validate. Invoicing's
   own *Unreconcile* button on a document still deletes.
5. **Full reconcile is not built as a model.** Its nearest form is the **Matching #** without `P`, shown on each line
   (Matching Number) and on both items — a full reconcile's number in Odoo. Building it would mean adding a worksheet
   and changing Invoicing's Match to write it, which is not append-only.
6. **Payment Status after a bank match comes from Invoicing's Match**: a **credit note** settled by a bank transaction
   reads **Reversed** (Odoo: Paid), because Match treats the transaction's entry as a plain journal entry; Match does not
   set the document's *Last Payment Date* for a bank match. Its *Payment number* is a lookup through Payments and cannot
   be set from here.
7. **Amount Due on a payment's or a transaction's entry** reads oddly (a payment's entry: −100; a transaction with a
   write-off: 0.50): Invoicing computes Amount Due = Total − Amount Paid on every journal entry. Not changed.
8. **A payment's own Status is not changed** by a bank match: payments here post straight to the bank account, which
   Odoo also treats as matched (`account_payment.py:474-500`), so they are Paid already.
9. **Editing a reconciled transaction stores the new amount** (the entry is left alone and a message says why); Odoo
   refuses the edit (`account_move_line.py:1567-1572`).
10. **No partner check**: a line may pay another partner's document, as Odoo's community source allows.
11. **Single currency**; exchange differences and the cash-basis tax entries of `_reconcile_plan_with_sync` are not built.

## 7 · Found while building

- **A Relation (type 29) read as text in a code step's input stops the run** with *他表字段配置异常 null* (also in
  `27-manufacturing.md`). Pass row ids, numbers or text instead; the partner check was dropped for this.
  It stops only when the relation's target worksheet has a lookup for its title, or a title built from one (Product
  Variants' *Display Name*, Journal Items' *Number*); relations to Locations, Storage Categories or Package Types reach
  a code step fine. Found again on 20 Dec in Inventory's package putaway (`TEST-RUN-2026-12.md` P4-4).
- **A search step cannot read a Lookup (type 30)**: `hap workflow node controls … -a 400` and `-a 406` list no lookup.
  The *Account key* lookup added for this is unused, renamed *ZZ obsolete – Account key* and its description cleared
  (a pinned save of this module's own worksheet, version 5; the backup diff shows only its name and description moved).
- **In a search step, "relation is empty" is conditionId `32` and "not empty" `31`**; `7` stored but did not filter
  (as `27-manufacturing.md:196` found).
- **`hap workflow node save --type 13`** (get multiple) takes only `actionId appId conditions destroy execute fields
  filters name numberFieldValue operateCondition random selectNodeId sorts`, and needs `selectNodeId` and `destroy`.
- **`hap workflow node add --type 13 -a 400 --app-id <ws> --after <node> -n <name>`** inserts a step into a chain.
- **After a node save on a published workflow, `hap workflow publish <wf>`**; it answers with a new process id for the
  published copy, which is normal.
- **`record create` returns the new id as `data.rowid`**; relation listings use `rowId`.
- **Invoicing's Match marks a credit note settled by a bank transaction *Reversed*** and **Amount Due is Total − Amount
  Paid on every entry** (§6.6–7).
- **MyInvois' *Send To MyInvois on Confirm*** `6adad1e14c214f5981c58123` runs on posted **Customer Invoices and
  Customer Credit Notes** only: test with vendor bills.

## 8 · TEST records

| Worksheet | Records |
|---|---|
| Invoices (vendor bills, BILL) | BILL/2026/00007 `817c2cda-c4df-4b6b-9ea9-07342052aa4b` · 00008 `06faa0ba-d7ef-4a86-a1f4-abf882ebc943` · 00009 `26e498ac-f80d-4b03-8363-2ae44032da64` · 00010 `3ba7fde8-15d7-47c1-a3ab-344563c4055c` · 00011 `6c53c54b-fd92-41fe-989c-7ff988783032` |
| Invoices (vendor credit note, RBILL) | RBILL/2026/00001 `06a6ba21-9dbe-48f3-8711-da03f5fe76c9` |
| Invoice Lines | `e2ddd835-b620-4b1a-8632-c4b343d37564` · `15f13708-815a-4105-95a7-6c6e0659e8dc` · `565af5a8-a299-4b46-ade5-602c6510af3f` · `45376779-67c4-419e-9b5e-423956b1916a` · `0aaac040-8763-4ab5-90d8-ee7f4c4b719a` · `78518390-d931-4718-bdb9-2250ede98219` |
| Bank Transactions (BNK1) → their entries | R1 `ebd64178-92d1-4226-8c15-33d571926b83` → BNK1/2026/00004 `1d1572a0-b3dc-4abd-a8cf-7f057ebca06a` · R2 `8ae1bffd-32d9-46e2-9527-df5afe91d08a` → 00005 `e5f3b2c0-aad2-4a03-865f-c5008ff38168` · R3 `fd7c2b54-a2e1-4f95-b9ad-dd94e1bf8d4a` → 00006 `4b2e1581-a082-4f1f-9313-2385ecf2d7bd` · R4 `37f70f52-3677-4a6d-9c85-e7204b4076a9` → 00007 `1b3fa9e2-1378-433c-9564-fc47e170c903` · R5 `7231bbf0-e6d9-467d-90e6-bb30344d2e7c` → 00008 `e0a8f458-69e8-48c5-a4ef-71e38e97c6e3` · R6 `2ae25001-b5d5-415c-bdbc-b90a8e2a9e97` → 00009 `09c5d980-95c6-4768-bc03-5e3bb1ff97f9` · R8a `7d27392d-7e2c-40b0-ba02-fc3025ffda42` → 00010 `10661167-73f8-4b19-ace2-36099d532f00` · R8b `043d5e62-b363-459e-a083-eadc2593d8c7` → 00011 `4254b2b9-2191-4656-aa86-97de3076a21e` · R8c `d3d5f1a5-bde4-45ed-aed5-1306c2b368ee` → 00012 `116427aa-1a5f-4923-a59c-c569987c50a4` · R8e `c331642f-38bf-46dc-9a27-51a0cfce82ae` → 00013 `cf377f81-ea45-4861-856d-911a32efaba1` · R8g `505f6556-17b2-488a-9c5e-e961d811cc9c` → 00014 `6ca6ee3b-1fb5-42a6-9bd7-ee082b17f8a0` · R11 `08b09684-8a99-4824-ab3c-2a2100593295` → 00015 `773153c0-a7d0-496f-82ae-92921d53bebb` |
| Bank Reconciliation Lines (15; named after their documents) | `859e448b-e5b1-4a93-a4dc-2a3783a71d3f` · `ace6008b-680f-4722-9a64-42924b1ba1ec` · `39064e72-9f9d-46e9-b061-becf0a1cb1aa` · `1e5b0a88-d254-4dd7-add6-1475c2ee0322` · `f4665f04-79c9-4322-9306-dc9e044ad43e` · `f8241d87-ae57-4640-ac55-4c65def100db` · `ff2830b8-7a17-42e3-af27-3d7f06d7dbde` · `56bcc047-48cc-45b1-9db3-be2d99cdd75b` · `dffca015-956c-4970-962d-3aff283b0713` · `5c81b6ea-3aba-44aa-a45e-565445f0180c` · `f1300270-0ba1-40a3-956d-87caafc90132` · `e25be722-6741-4ce6-bd5d-e481c84d7483` · `5be57876-0c4a-494f-8542-86db56f453fa` · `e0fa5885-14e2-4600-ae77-4a95b4c93729` · `82172282-0f0d-444b-a68d-59adf2287ff1` |
| Reconciliations #93–#103 | `1485afe9-9e8f-46f4-8c9a-cd3b0c9551ad` · `91fdea71-6e9e-4d3e-b939-adc740e6c21d` (undone) · `973a06a7-b31c-4099-93d7-f8b8c4dd20df` · `3a4c0485-613b-4370-a35a-4ffd82bced1f` · `095dc3e9-88f8-4f0a-ad08-973f287f00c5` (undone) · `83c8a07a-5583-4a77-b03a-4b18b4fca9d6` (undone) · `5cd026eb-e5a0-45b7-af85-ac333ab1ec87` · `e67c03fa-f1e0-46aa-ac52-073251fab772` · `980884e7-14d7-4a22-981d-084c77e6713e` · `c3644ba9-6ce4-4f84-beea-557346e72391` · `55d3ed50-8156-42ae-b8bd-d25d67611b79` |
| Journal Items | the bills' and the entries' own items, and the counterparts booked by Validate (`910fe401-e133-4bef-916a-81e3c6a2efa3`, `2eefbfd1-fff3-4060-8866-0e22220aef44`, `6ed9e41c-eb40-4b39-95d1-ccd33de5e6ce`, `5ede6f30-8413-43dd-ad8b-68cedcd3107f`, `8f87215d-7b78-4ede-a571-5ead86b7d222`, and those of R3, R6 and R11): read them from each entry's Items |
| Changed by the tests (TEST, from `37-expenses.md`) | payment PBNK1/2026/00012 `4d3c3e45-fea1-4a16-9d2e-d67a42dea1bc` (its bank item matched, #101) · receipt BILL/2026/00006 `8927690e-fbcb-4b5b-968b-cde26afdaa04` (Paid) · expense E3 `8e56edf5-c275-4259-96ca-e70d0f0602ea` (Paid) |

The TEST bills and credit note took real **BILL** and **RBILL** sequence numbers (00006–00011, 00001): the next real
documents continue after them.
