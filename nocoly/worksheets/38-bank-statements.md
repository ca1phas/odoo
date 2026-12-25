# 38 · Bank Statements — requirements, build and tests

| | |
|---|---|
| Odoo models | `account.bank.statement` (Bank Statements) · `account.bank.statement.line` (Bank Transactions, the statement's lines) |
| Odoo menus | Accounting › Bank and cash journals › **Statements** and the journal's **Transactions** list |
| Reference | **[19.0]** the source only: `addons/account/models/account_bank_statement.py` (373 lines), `account_bank_statement_line.py` (870 lines). **[tenant]** `reference/odoo-19.4/account.journal.md` (Default and Suspense Account of BNK1, l.95), `account.move.md` l.83 and `account.move.line.md` l.61 (`statement_line_id`). The reconciliation widget itself is not in 19.0 community (it is in the enterprise `account_accountant`): see `39-bank-reconciliation.md` |
| Status | **Built and tested through the API on 15 Dec 2026** — 17 tests, all pass after 3 fixes found on the way (§5). **Not UI-verified** |
| Live | App **EMS**, section **Invoicing** `6aa8f3ecbf00c316381dbbe8`, two new worksheets at its foot |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026 |

---

## 1 · What Odoo does [19.0]

| Odoo | Where (`account/models/`) | What it does |
|---|---|---|
| Statement fields | `account_bank_statement.py:20-110` | Reference (`name`), External Reference (`reference`), Date, Starting Balance (`balance_start`), Computed Balance (`balance_end`), Ending Balance (`balance_end_real`), Currency, Journal, Statement lines (`line_ids`), Is Complete, Is Valid, Problem (`problem_description`), Attachments |
| Reference | `:118-124` | `"<journal code> Statement <date>"` when none is typed |
| Date | `:133-138` | the date of the statement's **latest** posted line |
| Starting Balance | `:140-167` | computed once, when the statement is made: the previous statement's Ending Balance (plus lines between them that belong to no statement); editable |
| Computed Balance | `:169-173` | Starting Balance + the posted lines' amounts |
| Ending Balance | `:175-178` | defaults to the Computed Balance |
| Is Complete | `:190-194` | it has posted lines and Computed Balance = Ending Balance |
| Is Valid | `:196-207, 228-240` | the first statement of the journal, or Starting Balance = the previous statement's Ending Balance |
| Problem | `:209-217` | *"The starting balance doesn't match the ending balance of the previous statement, or an earlier statement is missing."* · *"The running balance (%s) doesn't match the specified ending balance."* |
| Line = journal entry | `account_bank_statement_line.py:14` | `_inherits = {'account.move': 'move_id'}`: every line **is** a journal entry |
| Line fields | `:20-180` | Journal Entry (`move_id`), Journal, Statement, Partner, Bank Account Number, Partner Name, Label (`payment_ref`), Journal Currency, Amount, Foreign Currency and Amount in Currency, Running Balance, Residual Amount, Is Reconciled, Transaction Type, Sequence |
| Journal from the statement | `:395-403` | a line made without a journal takes its statement's |
| Amount | `:418-419` | 0 when not given |
| The entry | `:390-445, 653-708` | the move is an *entry*: a **liquidity line** on the journal's Default Account (debit when money comes in) and a **counterpart** on the journal's **Suspense Account**, both labelled with the line's Label; then **posted** at once |
| No suspense account | `:660-667` | *"You can't create a new statement line without a suspense account set on the %s journal."* |
| Editing a line | `:821-862` (`_synchronize_to_moves`) | label, amount, partner and currency are written into the entry in place |
| Residual Amount, Is Reconciled | `:291-318` | what is still on the suspense line; reconciled when nothing is |
| Deleting a line | `:454-461, 506-510` | deletes its entry (or cancels it under a restrictive audit trail); refused on a valid statement |
| Running Balance | `:182-260` | computed per line in date order, not stored |

## 2 · Fields

`*` required. Every id is in `build/ids.json` under `Bank Statements: <label>` and `Bank Transactions: <label>`.

| Worksheet | Id | Fields |
|---|---|---|
| **Bank Statements** (`account_bank_statement`) | `6b20c87a050e3b2a11d0fd2d` | Reference (title) · Date (date, `showformat` 0, `showtype` 3) · *Journal (→ Journals: Bank, Cash and Credit Card only) · External Reference · Starting Balance · Ending Balance · **Computed Balance** (formula: Starting + Transactions total) · **Is Complete** · **Is Valid** · **Problem** (function formulas, read-only) · Previous Statement (→ Bank Statements, read-only) · Previous Ending Balance (stored lookup) · Statement lines (the transactions, a list) · Attachments · hidden: Order key, Statement sequence (auto-number), Transactions total and Transactions count (roll-ups) |
| **Bank Transactions** (`account_bank_statement_line`) | `6b20c896a62994a5e39a7940` | Label (title) · *Date · Amount · Partner (→ Contacts) · Reference · Journal (→ Journals: Bank, Cash and Credit Card) · Statement (→ Bank Statements, two-way: *Statement lines*) · Journal Currency (read-only, MYR) · Partner Name · Bank Account Number · Journal Entry (→ Invoices, **one-way**, read-only) · Is Reconciled · Residual Amount · Message (read-only: why the entry was not made or changed) · hidden: Date day (not used) |

No control was added to an existing worksheet in this module. **Proof** (every key of every control, snapshot before
the module against 13:30 app time): Journals 28 → 28, Journal Items 34 → 34, Invoices 134 → 134 — nothing added,
nothing changed. Contacts 61 → 61; its *Account Receivable* and *Account Payable* differ only in `defsource` (they embed
their default record as it now stands), as recorded in `37-expenses.md` §2.

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Bank Statements: a statement takes its place in the journal** | `6b20c97d7550ca82e627a668` | On create, and when Journal or Date changes. Date empty → today. With a journal: writes the **Order key** (the date as a day number × 100000 + the statement's sequence), calls the sub-process below for itself, Starting Balance empty → the previous statement's Ending Balance (0 for the first), Ending Balance empty → the Computed Balance, Reference empty → `"<journal code> Statement <date>"`; then the statement just after it, and every statement that pointed at it, find the one before them again |
| Bank Statements Sub - A statement finds the one before it | `6b20c9ce9f49f7a96707cdbe` | the statement of the same journal with the highest Order key below its own → Previous Statement; none → Previous Statement emptied |
| **Bank Transactions: a transaction keeps its journal entry** | `6b20cdc87550ca82e627ec4a` | On create, and when Label, Date, Amount, Partner, Reference, Journal or Statement changes. No journal but a statement → the statement's journal; no date → today. **No entry yet** → checks the journal's Suspense and Default Account (Odoo's message when one is missing), makes a Journal Entry (Draft, the transaction's partner, label as reference, date, journal), its **bank line** (Default Account, sequence 10) and **suspense line** (Suspense Account, sequence 20), calls Invoicing's **Confirm one document** `6aed2a4a25c83a31540eb6aa` to number and post it, links it and sets Journal Currency and Residual Amount; says why if it was not posted. **An entry already** → reconciled (Is Reconciled, or its suspense line's residual differs from its balance) → only a message; otherwise the entry's header and both lines follow the transaction in place and Invoicing's **A journal entry's Total** `6b18d41d37de72479d8a1a09` recomputes the entry's total. Last, a transaction in a statement sets the statement's **Date** to its latest transaction's |
| **Bank Transactions: a deleted transaction cancels its journal entry** | `6b20d0667550ca82e6281694` | On delete: its entry goes to Invoicing's **Cancel one document** `6b16c493406cffbe8aedefcd` (lock dates checked there; the owner's *Journal items follow their document* then cancels the lines and takes their matches off) |

Invoicing's workflows are **called, not changed**: three sub-process steps point at them (`node save --type 16`,
`executeType` 3, wait for it to finish), the way `27-manufacturing.md` calls Inventory's.

## 4 · Views

| Worksheet | View | Id | Shows |
|---|---|---|---|
| Bank Statements | All | `6b20c87a050e3b2a11d0fd31` | every statement |
| Bank Statements | With a Problem | `6b20d082050e3b2a11d0fe91` | Problem not empty, newest first |
| Bank Transactions | All | `6b20c896a62994a5e39a7944` | every transaction |
| Bank Transactions | To Reconcile | `6b20d082e65be97d2483b1be` | posted (has an entry) and not reconciled, newest first; quick filters Journal and Partner |
| Bank Transactions | Needs Attention | `6b20d082e65be97d2483b1c0` | Message not empty |

## 5 · Tests — 15 Dec 2026, through the API, up to 13:30 app time

All on TEST records in journal **Bank** (BNK1). Read back with `record get` and the relation listing.

| # | Test | Expected | Result |
|---|---|---|---|
| 1 | TEST St A, BNK1, no Reference, Ending Balance 100 | Reference `BNK1 Statement 2026-12-01` | **Pass** (then renamed *TEST St A*) |
| 2 | Same: it is the first BNK1 statement | Previous Statement empty, Starting Balance 0, Is Valid ticked | **Fail, fixed** — the first build found **itself** as the previous statement (date conditions in a search do not filter, §7); after the Order key: **Pass** |
| 3 | Order key | 9831 × 100000 + 1 = 983100001 | **Pass** |
| 4 | TEST St B, 10 Dec, nothing typed but journal and date | Previous = A, Starting = 100, Ending = Computed (100), Is Valid | **Pass** |
| 5 | TEST St C, 5 Dec (between A and B), Starting 50, Ending 80 | C's Previous = A; **B's Previous moves to C** | **Pass** |
| 6 | Gap flagged | C: Is Valid unticked, Problem *"The starting balance does not match …"*; B the same (100 ≠ 80) | **Fail, fixed** — Is Valid read 0 with Problem empty (two formula faults, §7); **Pass** after |
| 7 | Gap closed: C Starting 100, Ending 100 | C and B valid | **Pass** |
| 8 | B follows C on its own: C's Ending 90, then 100 | B invalid with the message, then valid, with no save of B | **Pass** |
| 9 | TEST Tx 1, 250, in B, **no journal**, partner *TEST Expense 37 - Ivan* | Journal = Bank (from B); entry **BNK1/2026/00002** posted: Dr 210100 Cash At Bank 250, Cr 210400 Bank Suspense Account 250, partner on both lines; Journal Currency MYR, Residual 250, no message | **Pass** |
| 10 | Statement date follows its latest transaction | B's Date 10 Dec → 8 Dec, and its Order key and place recomputed | **Pass** |
| 11 | Computed Balance and running-balance message | B: 100 + 250 = 350; Problem *"The running balance (350) does not match the specified ending balance."* | **Pass** |
| 12 | Is Complete | B Ending 350 → Is Complete ticked, Problem empty | **Pass** |
| 13 | Edit Tx 1: amount 300, new label | entry follows in place | **Fail, fixed** — the first build took *Residual ≠ Amount* for "partly reconciled", which is true after any amount change; now it compares the suspense line's residual with its balance. Amount 320: both lines 320, label and reference follow, entry total 320, residual 320, B Computed 420 — **Pass** |
| 14 | TEST Tx 2, −45.50, BNK1, no date, no statement | Date today; entry BNK1/2026/00003: Dr Suspense 45.50, Cr Bank 45.50, posted | **Pass** |
| 15 | TEST Tx 3, no journal, no statement | Message *"Choose the bank or cash journal of this transaction."*, no entry | **Pass** |
| 16 | TEST Tx 4 in *Miscellaneous Operations* (no suspense account; only the API can pick it) | Odoo's message *"You can't create a new statement line without a suspense account set on the Miscellaneous Operations journal."*, no entry | **Pass** |
| 17 | Views | To Reconcile: Tx 1, Tx 2 · Needs Attention: Tx 3, Tx 4 · With a Problem: St B | **Pass** |
| — | A reconciled transaction is edited | message, entry unchanged | tested in `39-bank-reconciliation.md` |
| — | A transaction is deleted | its entry cancelled | **Not run** — deleting is not approved in this run |
| — | The forms, the Statement lines list, the Journal filter on the form | — | **Not run** — needs a browser |

## 6 · Differences from Odoo

1. **A transaction is not itself a journal entry.** HAP has no inheritance: the transaction holds a one-way relation
   *Journal Entry* to a separate Invoices record. The reverse list (*Statements* on the entry) was **not** added to
   Invoices: a two-way relation would write to Invoices on every link, and its 36 workflows belong to others.
2. **Statements are ordered by date, then by when they were made** (the Order key), not by Odoo's line index.
3. **Starting Balance is the previous statement's Ending Balance only.** Odoo also adds lines in between that belong
   to no statement; not built.
4. **Single currency.** Journal Currency is text "MYR"; Foreign Currency, Amount in Currency and their rates are not built.
5. **Residual Amount carries the transaction's own sign** (money in: positive). Odoo shows the suspense line's
   residual, negative for money in.
6. **Running Balance per transaction, Sequence, Transaction Type and the online-sync fields are not built.**
7. **Changing a transaction's journal after its entry is made** moves the entry and its lines to the new journal's
   accounts, but the entry keeps its number.
8. **The statement's date** follows its latest transaction when a transaction is saved; a transaction moved out of a
   statement does not recompute the statement it left.
9. **A statement's Date is filled by its transactions, but stays as typed when it has none** (Odoo leaves it empty).
10. **Deleting a transaction cancels its entry** (Odoo deletes it, or cancels under a restrictive audit trail) and is
    not refused on a valid statement.
11. **Two quick edits of a new transaction** (the second before the first run ends) could make two entries; Odoo has
    no such race.

## 7 · Found while building

- **A search step's condition on a Date (type 15) does not filter, even with `showtype` "3"** — the run does not fail
  (unlike Phase 7's `NumberFormatException`), the condition is simply dropped: *the statement before this one* came
  back as the statement itself, the only one there was, with Record ID ≠ itself in the same group. Dropping the date
  conditions made Record ID ≠ work. Compare **numbers**: the Order key is a `dateDiff` day count (from 2000-01-01, both
  ends counted) × 100000 + the auto-number, written by the workflow into a hidden Number.
- **A number formula step reads an auto-number as a number**: `$dd$*100000+$me-<auto-number>$` gave 983100001 for
  `000001`.
- **Record ID ≠ in a search is conditionId `10`**; the MCP's `ne` stored `2` (the text family's *is not any of*), which
  did not exclude the record. Fixed by a re-save of the condition (`p8b/fixq.py` pattern: copy the stored groups,
  change `conditionId`, `node save` with `fields`, `numberFieldValue` and `destroy` for a get-multiple step).
- **A checkbox-type function formula (`enumDefault2` 36) does not store `IF(x,1,0)`**; the bare boolean `OR(…)` /
  `AND(…)` stores ticked and unticked.
- **A function formula that reads a Relation got two different answers in one record**: `CONCAT($rel$,"")==""` was
  false in *Is Valid* and true inside *Problem*'s `IF`. *Is this the first statement?* now reads the stored lookup
  *Previous Ending Balance* instead of the relation.
- **A text function formula computed empty** with an apostrophe in a string (*doesn't*) and `ROUND` inside `CONCAT`;
  written as *does not*, with the number unrounded, it computes. Which of the two broke it was not isolated.
- **A self-relation is re-saved on every pinned save** of its worksheet (Previous Statement shows as changed each time,
  with no key the script set). Expect it in a signature diff.
- **The MCP inserts a node into the middle of a chain** when `prevNode` names a node that already has a successor
  (dateDiff, order key and its write went between *Its journal* and the sub-process).
- **A delete trigger** offers the deleted record's fields to later steps (its Journal Entry is read there); the run itself was not tested.

## 8 · TEST records

| Worksheet | Records |
|---|---|
| Bank Statements | TEST St A `66a43f83-4d70-4ac0-97d7-64df631c6153` · TEST St B `6cdbfa5c-99ac-48db-872c-a48d7334b104` · TEST St C `12696dcb-5808-4163-b693-9f63f1d88f9c` (all BNK1) |
| Bank Transactions | TEST Tx 1 deposit edited `717c180a-32a0-46c8-a0ac-2f470fa224e5` · TEST Tx 2 withdrawal `652ae48c-32d1-4cdc-a8ea-0a0a0d59fc81` · TEST Tx 3 no journal `82b6f51f-3921-46a1-8a0c-9869f8d67db6` · TEST Tx 4 journal without suspense `43306ca3-d120-48dd-83f2-fd04f8727a47` |
| Invoices (journal entries) | BNK1/2026/00002 `80d9ac97-6aa1-447c-ad31-52b6eb83b971` (Tx 1) · BNK1/2026/00003 `d71e850a-10bc-4602-99c6-218e8185ac9c` (Tx 2) |
| Journal Items | Tx 1: `810cb4b4-cea1-47a9-b8e7-98da15ba44cb` (bank), `76234bb4-c6ec-4fbe-b977-b7736de4f55a` (suspense) · Tx 2: `7d24bd2f…` and `1d4c22e6…` (read their ids from the entry's Items) |

**Delete the TEST statements before the first real BNK1 statement is entered**: a new statement takes the latest
TEST one as its previous statement and its Ending Balance as its Starting Balance.
