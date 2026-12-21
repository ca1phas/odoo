# 41 · First In First Out and Perpetual (at invoicing) — round 2, 21 Dec 2026

The user, 21 Dec 2026: "FIFO 和 Perpetual 库存估值 继续测试". Built on Casimir's valuation module (Invoicing: *A done
stock move gets its value* → *Value a stock move*, the average-cost flow *A receipt updates the average cost*, the
closing *Generate the stock closing entry*), which is **called, not changed**, except where this file says so.

Facts below come from the Odoo 19.0 source under `addons/` (the reference tenant is gone).

## 1 · First In First Out (FIFO)

**Odoo** (`stock_account/models/product.py` `_run_fifo`, `_run_fifo_get_stack`, `_update_standard_price`): a receipt
keeps its purchase price as its value; an outgoing move takes the value of the oldest receipts that still make up the
stock on hand; the product's cost becomes the stock's value divided by its quantity (the last receipt's price when
nothing is left).

| What | Id |
|---|---|
| Product Categories › Costing Method option **First In First Out (FIFO)** (version-pinned save, Product Categories v41) | `b27200c9-fa4f-5885-8044-01d2d1e1d615` |
| Workflow **Invoicing - A FIFO move gets its value and sets the cost** (a copy of the average-cost flow) | `6b2905c2ffa867db91e50f29` |
| · its search *Its valued moves* (the product's moves with a Valuation kind, by Valuation Date) | `6b290630fde3866cd8c383d3` |
| · its code *The FIFO value* (offline cases: 10 pass) | `6b28b857fde3866cd8b4051d` |

Trigger: a stock move's **Valuation Date** is written and its Valuation kind is *in* or *out* (Casimir's flow writes
both). Path: the category's Costing Method is FIFO → the product's valued moves → the code works out this move's value
(receipts: purchase price × quantity; deliveries: the oldest layers) and the new cost → *Value the move* (Unit Cost,
Value, Valuation Amount), *Set the product's cost* (variant Cost and Logged Cost), *Show the cost on the product* (a
single-variant product). Casimir's *A changed cost is noted in the value of stock* sees no revaluation: the cost follows
the stock, as in Odoo.

**Fixed while testing (F23):**
1. *Its valued moves* first had two OR-ed condition groups (product and kind *in* / product and kind *out*); the run
   failed at the code step with cause 20006 *批量动作来源数据太多* — every valued move of every product came through.
   Rewritten as one AND group (product = the found variant's record id, `sourceType` 0 with `sureNodeId`, as the working
   builders write it; Valuation kind not empty). The first receipt's valuation was run again (`hap workflow trigger`).
2. The FIFO path kept the average-cost flow's second condition (*Unit Cost is not the move's Unit Price*), so a delivery
   went down no path and kept the average value (−225.00). The path now holds only *Costing Method = FIFO*.

## 2 · Perpetual (at invoicing)

**Odoo** (`stock_account`): `account_move_line.py` `_compute_account_id` — a vendor bill's line for a storable product of
a real-time category books to the category's **Stock Valuation Account** (not dropshipped); `account_move.py`
`_stock_account_prepare_realtime_out_lines_vals` — a posted customer invoice, credit note or sales receipt gets two
*cogs* lines per such product: the stock account credited and the expense account (the product's, else the
category's) debited, at the delivered moves' average value (`_get_cogs_value`, `stock_move.py` `_get_cogs_price_unit`),
else the cost; a credit note the opposite; reset to draft removes them; `stock_move.py` `_create_account_move` — a move
into or out of a location with its own *Stock Valuation Account* (Odoo's *Loss Account*) books its value between that
account and the stock account, in the stock journal.

| What | Id |
|---|---|
| Product Categories › Inventory Valuation option **Perpetual (at invoicing)** (Periodic stays the default) | `680c3bd4-85b5-56dd-be2d-f9b2e410ae3c` |
| **P1** Invoice Lines: a stock product on a vendor bill books to stock | `6b29085bbecccd95cfea87bd` |
| Invoices › **Cost of Goods Sold Entry** (one-way relation to Invoices; read-only, off the create form; Other Info › Accounting, beside Purchase Orders) | `6b290a7dee32e0febcef704b` |
| **P2** Invoicing - A posted customer invoice books its cost of goods sold (perpetual) | `6b290b8af628c04aa312b7c4` |
| · its sub-process *Invoicing Sub - An invoice line books its cost of goods sold (perpetual)*, run line by line (sequential, carry on after an error) | `6b290c54becccd95cfeaba81` |
| **P2b** Invoicing - A customer document set back to draft or cancelled cancels its cost of goods sold entry (perpetual) | `6b290ef0becccd95cfeb01a0` |
| Locations › **Stock Valuation Account** (`valuation_account_id`; own row under Location Type, the 15 controls below moved down one row) | `6b290fe7bb0a1fd6d9c11d70` |
| Stock Moves › **Journal Entry** (`account_move_id`; read-only, off the create form; beside Valuation Date) | `6b290ff3ee32e0febcef707d` |
| **P3** Invoicing - A perpetual stock move into or out of a location with an account books its value | `6b29101df628c04aa3131f95` |

**P2, line by line.** For each product line of the posted document: its product, template and category; only a tracked
product whose category is Perpetual with a stock account. Its sales order line is read **from the line's own relation**
(a get-multiple 13/401, so a line with none finds none instead of failing), a small code step picks its record id
(`none` when there is none) and its Dropship, and the order line's valued moves are searched by that id. The code *What
the line cost*: Standard Price → the variant's Cost; average and FIFO → the delivered moves' value over their quantity,
else the Cost; quantity in the product's unit (Absolute Quantity factors, as Odoo's `_compute_quantity`); nothing when
dropshipped, when there is no expense account, or when it comes to 0. The first line that books something makes the
entry (Journal Entry, Inventory Valuation journal, the document's Accounting Date and customer, reference = the
document's number, Draft) and links it to the document; each line adds its two journal items. The parent then runs
Invoicing's **Confirm one document** on the entry.

**P2b.** The document leaves Posted (Draft or Cancelled) with an entry linked: Invoicing's **Cancel one document** on the
entry (its lock-date check applies); when it reads Cancelled, the link is cleared, so posting again books afresh.

**P3.** A minute after a move is valued (so the FIFO and average-cost flows have finished rewriting its value): a
perpetual product's move from a location with an account → Dr stock account / Cr the location's; into one → Dr the
location's / Cr stock account; at the move's value; in the Inventory Valuation journal, dated the day; linked on the
move; confirmed by **Confirm one document**.

**Fixed while testing (F24):**
1. **P2 never ran.** Casimir's *Confirm one document* (editing id `6aed2a4a25c83a31540eb6aa`) has its data changes start
   only the workflows on its trigger list (config `triggerType` 1). P2 `6b290b8af628c04aa312b7c4` was added to that list
   (and later D6's *A posted invoice writes its analytic lines*, 42 §D6); published. Nothing else in it changed.
2. **P2's line step stopped at its code step** with 他表字段配置异常: a Relation or a lookup from a found record given to a
   code step stops the run. The units now come from two searches (*The line's unit*, *The product's unit*, their factor
   only); the expense account is checked by the path condition (*go* = 1 and the product's or the category's Expense
   Account not empty), not in the code.
3. **P3 stopped the same way** on the two locations' Stock Valuation Account: the code gets no Relation now; the branch
   picks the side — *The source location* (it has the account), *The destination location* (the source has none, the
   destination has one), *Neither*.
4. **P3 booked nothing for a count move into Inventory adjustment.** The MCP batch had put the five *to the location*
   steps at the end of the *source location* path (its known branch fault), so the destination path was empty, and a
   move out of a location with an account would have booked twice. The five steps were deleted and rebuilt in the
   destination path (journal lines linked to the entry by its record id, `fieldValueId` `rowid`); published; run again
   on the move: **STJ/2026/00005**, 611100 Dr 12.00 / 260400 Cr 12.00.
5. D1 made the cost child kit-aware (42 §D1).

## 3 · Where this differs from Odoo (also in `DECISIONS.md`)

| Odoo 19 | Here | Why |
|---|---|---|
| The cost of goods sold lines sit on the customer invoice itself (`display_type` cogs) | A separate journal entry in Inventory Valuation, linked from the invoice | The owner's posting workflow is not changed |
| Reset to draft deletes the cogs lines | The cost entry is cancelled and kept | Posted entries are not deleted in this app |
| A later invoice of the same order line trues up what earlier ones booked (`_get_posted_cogs_value`) | Each invoice line books its quantity at the order line's average delivered value | The same total unless the average moved between invoices |
| FIFO invoiced before delivery: the value of the next FIFO layers (`_run_fifo`) | The variant's Cost | Rare; the closing trues up the stock account |
| No expense account: the journal's default account | No entry for that line | A category always has one here |
| Fiscal position maps the accounts | Not applied | — |

**Not needed: the closing.** Odoo 19's closing compares each stock account's balance with the value of the stock booked
to it, whatever the valuation (`res_company.py` `_get_stock_valuation_account_vals`); Casimir's closing does the same
(per account: books, moves' value, cost changes). Perpetual bills and cost entries already move the account, so the
closing only books what is left (received not billed, delivered not invoiced). The plan's step "the closing skips
Perpetual categories" was dropped: it would book the stock out of the account a second time.

## 4 · Tests (browser; *EMS test plan* page)

| Flow | Log | Result |
|---|---|---|
| F23 FIFO: category, product, 10 @ 10.00 and 10 @ 20.00 received (values 100.00 and 200.00, cost 10.00 then 15.00, no revaluation line), 15 delivered (−200.00, unit cost 13.33, cost 20.00), then 2 more sold (−40.00, cost 20.00) | p105 | **Pass** after fixes 1–2 of §1 |
| F24 Perpetual: loss account on Inventory adjustment, category, product, 10 @ 12.00 received, the bill's line on 260400, 4 sold and invoiced (INV/2026/00020) → cost entry 48.00 (STJ/2026/00002), reset to draft → cancelled and unlinked, posted again → STJ/2026/00003, a count of 5 where 6 are on hand → STJ/2026/00005, 12.00 to 611100 | p106 | **Pass** after fixes 1–4 of §2 (the count entry rechecked in the browser after fix 4) |
