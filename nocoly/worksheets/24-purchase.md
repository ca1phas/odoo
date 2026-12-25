# 24 · Purchase — requirements, build and tests

| | |
|---|---|
| Odoo model | `purchase.order` (+ `purchase.order.line`) |
| Odoo menus | Purchase › Orders › **Requests for Quotation** (`purchase_rfq`) and **Purchase Orders** (`purchase_form_action`) — two views of one table |
| Reference | The 19.0 source only: `addons/purchase/models/purchase_order.py`, `purchase_order_line.py`, `views/purchase_views.xml`; `addons/purchase_stock/models/` for receipts. casimir had no Purchase app and is gone, so **there is no tenant extract for this model** |
| Status | **Built and tested through the API on 14 Dec 2026** — 24 tests pass, 1 fails (a workflow since replaced and deleted), 7 not run (browser, deletion or a posted bill needed). The **Inventory receipt** was added the same evening on the owner's go-ahead (§6.1). **Not UI-verified**: no browser was used |
| Live | App **EMS** `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, section **Purchase** `6b1fa86eaf1ecb19308211b1`, appended at the foot of the menu |
| Built by | Claude, through the Nocoly MCP only (no hap CLI in the container), over two sessions on 14 Dec 2026 |
| Date | 14 Dec 2026 |

---

## 1 · Shape

`purchase.order` is the mirror of `sale.order` (16): one table holding both requests and orders, split by
**Status**, a table of lines with sections and notes, and a totals block. Odoo's states are
`draft` **RFQ** → `sent` **RFQ Sent** → `to approve` **To Approve** → `purchase` **Purchase Order**, with `cancel`
**Cancelled** off the bar. The name is given at creation from the sequence **P** + five digits (`P00001`), not on
confirmation as a sales order's is.

What Odoo does, read from the 19.0 source:

| Odoo | Where | What it does |
|---|---|---|
| `button_confirm` | `purchase_order.py:631` | Only from `draft`/`sent`. Refuses with *"Some order lines are missing a product, you need to correct them before going further."* (`_confirmation_error_message`, `:663`) when a line that is not a section or note has no product. Then `button_approve` (`:621`) writes `state = purchase` and `date_approve = now`, unless two-step approval sends it to `to approve` |
| `button_cancel` | `:647` | Refuses a locked order, and an order with a bill that is neither draft nor cancelled: *"Unable to cancel purchase order(s): %s. You must first cancel their related vendor bills."* Otherwise `state = cancel` |
| `button_draft` | `:627` | `state = draft` |
| `_get_invoiced` | `:47` | Billing Status: **Nothing to Bill** unless `state = purchase`; **Waiting Bills** if any line that is not a section or note has `qty_to_invoice ≠ 0`; **Fully Billed** if none has and the order has bills; else Nothing to Bill |
| `qty_to_invoice` | `purchase_order_line.py` | With the default control policy `receive`: goods bill **received − billed**; services bill **ordered − billed** |
| `action_create_invoice` | `:766` | One `in_invoice` per order: vendor, fiscal position, payment term, `invoice_origin` = order name, `narration` = the order's terms (`_prepare_invoice`, `:930`), plus the Incoterm from `purchase_stock` (`purchase_stock/models/purchase_order.py:289`). One bill line per order line at `qty_to_invoice`, with price, discount and taxes (`_prepare_account_move_line`, `purchase_order_line.py:630`); a section or subsection is carried just before the next line. **19.0 has no "no invoiceable line" error any more** — it survives only as obsolete `#~` entries in the translations |
| Form header | `purchase_views.xml:131-149` | Send RFQ · Confirm Order · Approve Order · Send PO · Acknowledge · Set to Draft (cancelled only) · Print · Cancel (not locked) · Lock / Unlock. **19.0's form has no Create Bill button**: bills come from *Upload Bill* (the file uploader widget) and from the list's *Create Bills* |
| Actions | `:688`, `:710` | *Requests for Quotation*: `domain []` — every order — with `quotation_only` in the context, which only hides list columns. *Purchase Orders*: `domain [('state','=','purchase')]` |
| Lists | `:583-653` | Reference · Confirmation Date (orders) · Vendor · Expected Arrival (orders) · Buyer · Order Deadline (RFQs) · Source · Total · Status; Vendor Reference, Untaxed and Billing Status optional and hidden |

## 2 · Fields

### Purchase Orders — `6b1fa8816833155b66a6260a` (`purchase_order`)

| Field | Odoo | Type | Id | Notes |
|---|---|---|---|---|
| Order Reference | `name` | AutoNumber `P`+5, title | `6b1fa881a62994a5e39a2c20` | given at creation, also through the API |
| Status | `state` | Dropdown, read-only | `…2c21` | RFQ `471bb0aa-7888-41a0-b7db-724e16ecf9f4` · RFQ Sent `a81da702-5b16-4874-8ff9-69cc6da89aeb` · To Approve `be6cad1e-61f6-47a0-82f4-15bce413470c` · Purchase Order `0a9b5b45-1744-4211-b0e2-084338acd1d6` · Cancelled `c96f9a65-04af-4134-b7ae-fb294fad0202`. Form default RFQ |
| *Vendor | `partner_id` | Relation → Contacts, one-way | `…2c22` | |
| Vendor Reference | `partner_ref` | Text | `…2c24` | |
| *Order Deadline | `date_order` | Date-time | `…2c25` | form default now |
| Expected Arrival | `date_planned` | Date-time | `…2c26` | |
| Confirmation Date | `date_approve` | Date-time, read-only, off the create form | `…2c27` | written by Confirm Order |
| Buyer | `user_id` | Member | `…2c28` | form default the current user |
| Payment Terms | `payment_term_id` | Relation → Payment Terms, one-way | `…2c29` | form default the vendor's *Vendor Payment Terms* |
| Fiscal Position | `fiscal_position_id` | Relation → Fiscal Positions, one-way | `…2c2b` | form default the vendor's Fiscal Position |
| Incoterm | `incoterm_id` | Relation → Incoterms, one-way | `…2c2d` | |
| Source | `origin` | Text | `…2c2f` | |
| Billing Status | `invoice_status` | Dropdown, read-only, off the create form | `…2c30` | Nothing to Bill `1029312e-7868-47ae-9040-87c7f3df74aa` · Waiting Bills `e4503163-fbf4-4c15-a2b1-1a7e44216f2d` · Fully Billed `2d1515c2-ddbc-4426-b364-1d8a3d5dea80`. Kept by workflows (§4) |
| Order Lines | `order_line` | Relation → Purchase Order Lines, two-way, inline table | `6b1fa8d9a62994a5e39a2c83` | paired with the lines' Order Reference |
| ~~ZZ obsolete – Order Lines (unlinked subtable)~~ | — | Subtable, hidden | `6b1fa8c2e65be97d24836fb8` | **deleted 14 Dec 2026** (owner's decision 8); the other 21 controls read back unchanged |
| Receipts | `picking_ids` | Relation → Transfer, two-way, read-only, off the create form | `6b1fcacf050e3b2a11d0c49e` | reverse: **Transfer › Purchase Orders** `6b1fcacf050e3b2a11d0c49f` (single). Added 14 Dec 2026 for the receipt (§6.1) |
| Untaxed Amount · Total | `amount_untaxed` · `amount_total` | Roll-ups Σ Subtotal · Σ Total | `6b1fa92e6833155b66a62666` · `…2667` | |
| Taxes | `amount_tax` | Formula Total − Untaxed | `6b1fa932050e3b2a11d0b8eb` | an empty operand counts as 0 since 14 Dec 2026 |
| Terms and Conditions | `note` | Rich text | `6b1fa881a62994a5e39a2c31` | carried onto the bill |
| Bills | `invoice_ids` | Relation → Invoices, two-way, read-only | `6b1fa949a62994a5e39a2cb9` | reverse: **Invoices › Purchase Orders** `6b1fa949a62994a5e39a2cba` (single, appended at row 9999 — placement is the owner's) |
| Bill Count | `invoice_count` | Roll-up, count | `6b1fa9597b41a95eb722a705` | |
| Requested action | `x_purchase__action` | Text, hidden | `6b1fa9b6a62994a5e39a2cd6` | a button writes it, a workflow acts on it and clears it (§3) |

### Purchase Order Lines — `6b1fa8ada62994a5e39a2c66` (`purchase_order_line`, hidden from the menu)

| Field | Odoo | Type | Id | Form default |
|---|---|---|---|---|
| Description | `name` | Text, title | `6b1fa8ae6833155b66a62619` | the product's display name |
| Sequence | `sequence` | Number | `…261a` | 10 |
| *Display Type | `display_type` | Dropdown | `…261b` | Product `47ed5696-840a-4396-98c4-61a270944020` · Section `ed92914b-f399-4af2-9401-3c11c881926d` · Subsection `80be7933-8d9f-4910-be31-d19241fef352` · Note `8c71095d-58ec-4edc-8325-d403b01e0e67`; default Product |
| Product | `product_id` | Relation → Product Variants, one-way | `…261c` | |
| Quantity | `product_qty` | Number | `…261e` | 1 |
| Unit | `product_uom_id` | Relation → Units & Packagings | `…261f` | the product's Unit (since 14 Dec, late — decision 27) |
| Unit Price | `price_unit` | Number | `…2621` | the product's cost |
| Discount (%) | `discount` | Number | `…2622` | 0 |
| Taxes | `tax_ids` | Relation → Taxes, multiple | `…2623` | picker: active **Purchases** taxes only, as Sales' Order Lines offers Sales taxes (since 14 Dec, late — test 48) Form default: the product's Purchase Taxes (decision 27) |
| Received Qty | `qty_received` | Number | `…2625` | 0 — typed until an Inventory receipt exists (§6) |
| Billed Qty | `qty_invoiced` | Number, read-only | `…2626` | 0 — written by Create Bill |
| To Bill | `qty_to_invoice` | Number, read-only | `…2627` | kept by a workflow (§4) |
| Tax rate | — | Roll-up Σ Amount of the line's **Percentage** taxes, hidden | `6b1fa8b77b41a95eb722a6cf` | filter copied from Invoice Lines, 14 Dec 2026 (decision 12) |
| Tax rate (all taxes) · Non-percentage taxes | — | Roll-ups, hidden: Σ Amount of every tax · count of the taxes that are not Percentage | `6b1fd6fb7b41a95eb722afa8` · `6b1fd6fb7b41a95eb722afa9` | added 14 Dec 2026 so the open form shows tax (below); at row 9999, which a hidden field never shows |
| Tax rate (first tax) | — | Lookup of the first tax's Amount, hidden | `6b2001117b41a95eb722bc13` | stands in for *Tax rate (all taxes)* in the open form while no tax was picked by hand; stores nothing, so saved figures are untouched (test 54) |
| Product Type | — | Lookup of the product's type, hidden, stored | `6b1fa8b77b41a95eb722a6d0` | Goods / Service / Combo |
| Subtotal · Total · Tax | `price_subtotal` · `price_total` · `price_tax` | Formulas | `6b1fa8b77b41a95eb722a6d1` · `6b1fa8baa62994a5e39a2c71` · `6b1fa8be050e3b2a11d0b8d1` | Total = `cROUND(Subtotal×(1+rate/100),2)`, the rate being the *live* one (below) |
| *Order Reference | `order_id` | Relation → Purchase Orders | `6b1fa8d9a62994a5e39a2c82` | |
| Stock Moves | `move_ids` | Relation → Stock Moves, two-way, read-only, off the create form | `6b1fcae8050e3b2a11d0c4ac` | reverse: **Stock Moves › Purchase Order Lines** `6b1fcae8050e3b2a11d0c4ad` (single). Added 14 Dec 2026 (§6.1) |
| Order Status | `state` | Lookup of the order's Status, hidden, stored | `6b1fda2ca62994a5e39a35a6` | filled when a line is made and follows the order's Status (test 44); an appended lookup did not backfill the six lines made before 14 Dec 20:00, so each was moved to another order and back (test 46). The line rules of §3.1 stand on it |
| Product Template | `product_tmpl_id` | Relation → Products, one-way, hidden | `6b1ffba2e65be97d24838315` | the chosen variant's product; Unit and Taxes are read through it, as Sales' Order Lines does. Added 14 Dec, late (decision 27) |

**Since 14 Dec 2026 (decisions 11–12, through hap-cli):** the three line formulas and the order's Taxes carry
`nullzero "1"`, so an empty Discount counts as 0 — before, it emptied Subtotal, Total and Tax (workflow F still
fills 0 on lines made through the API). **Tax rate counts only Percentage taxes** — Invoice Lines' stored filter,
byte for byte — and, because the open form never computes a filtered roll-up, **Total reads the live rate** of
`common.LIVE`: `R + U×(1−min(1,|R|×10000))×(1−min(1,N))`, with R Tax rate, U *Tax rate (all taxes)* and N
*Non-percentage taxes*, as Order Lines and Invoice Lines do. On every saved line it equals Tax rate; Tax is still
Total − Subtotal. Each change was one version-pinned save, proved by `common`'s signature diff (tests 39–41).

## 3 · Buttons

Each button with logic runs a one-node workflow that writes **Requested action**; a worksheet-event workflow
triggered by that value does the work and clears it. That way every path can be run through the API, which cannot
press a button (`trigger_workflow` refuses a button workflow).

| Button | Custom action | Button workflow (writes) | Action workflow | Odoo |
|---|---|---|---|---|
| Confirm Order | `6b1fa991050e3b2a11d0b90c` | `6b1fa991a7d279fdd1b02596` → "Confirm Order" | `6b1fb7319f49f7a967f9e4cd` *Purchase Orders: Confirm Order* | `button_confirm` |
| Create Bill (this button and its workflow were **deleted on 26 Dec 2026**; the button is `6b2db3bf3c113f177063f14c` now, for one or several orders) | `6b1fa9917b41a95eb722a70c` | `6b1fa991406cffbe8aa21ec9` → "Create Bill" | `6b1fb7dfa7d279fdd1b116cd` *Purchase Orders: Create Bill* (v2) | `action_create_invoice` |
| Cancel | `6b1fa991050e3b2a11d0b90e` | `6b1fa9917550ca82e614b9e0` → "Cancel" | `6b1fb79aa7d279fdd1b11166` *Purchase Orders: Cancel* | `button_cancel` |
| Set to Draft | `6b1fa9917b41a95eb722a70e` | `6b1fa9917550ca82e614b9e7` — does the work itself: Status RFQ, Billing Status Nothing to Bill | — | `button_draft` |

The buttons' enable conditions were set by the first session and **cannot be read through the Nocoly MCP**; each
action workflow checks the Status itself, so a button pressed at the wrong time does nothing.

**Confirm Order.** Only from RFQ or RFQ Sent. If a Product line has no product: a notice to whoever asked, with
Odoo's message, and nothing else. Otherwise Status Purchase Order and Confirmation Date now. Two-step approval
(To Approve) is not built — Odoo's default confirms straight away.

**Cancel.** Only an order that is not cancelled yet. If one of its bills is **Posted**: a notice with Odoo's message
*"Unable to cancel purchase order(s): P0000x. You must first cancel their related vendor bills."* Otherwise Status
Cancelled. A draft bill does not block it, as in Odoo.

**Create Bill.** Only a Purchase Order whose Billing Status is Waiting Bills; otherwise a notice *"No bill was made
for P0000x: there is nothing to bill…"* (our guard — 19.0 has none, §1). It makes a **draft Vendor Bill**: Type
Vendor Bill, Status Draft, Number "Draft", Customer / Vendor, Payment Terms, Fiscal Position, Incoterm, Source
Document = the order's reference, Terms and Conditions, Accounting Date now, Tax mode Tax Excluded, Auto-post No,
Payment Status Not Paid, Journal = the first active Purchase journal by Sequence (today **Purchases**, BILL),
Purchase Orders = the order, owner = the Buyer. Then, through the sub-process *Purchase Orders: Create Bill - one
order line* `6b1fb84c37de72479dfafc75`, one bill line per Product line with To Bill ≠ 0, in Sequence order:
Invoice, Display Type Product, Product, Label = the line's Description, Quantity = To Bill, Unit, Unit Price,
Discount, Taxes, Sequence; and the order line's Billed Qty grows by that quantity. Invoice Lines' own workflow fills
the account (610200 Trade Costs in the tests); the bill's Due Date follows its Payment Terms through Invoices' own
workflow.

### 3.1 · Rules — built 14 Dec 2026 (decision 10), through hap-cli

From `purchase_views.xml:242-294` (19.0). All ten are interaction rules: they act in the form, not on API or
workflow writes. Each is written *action · is*, so the opposite applies while the condition fails.

| Rule | Id | On | When | Does | Odoo |
|---|---|---|---|---|---|
| A cancelled order's lines are closed for editing | `6b1fd573a62994a5e39a352e` | Purchase Orders | Status is Cancelled | Order Lines read-only | `order_line` `readonly="state == 'cancel' or locked"` (no Lock here) |
| Received and Billed show only on a Purchase Order | `6b1fd575050e3b2a11d0c53f` | Purchase Orders | Status is Purchase Order | shows the Order Lines columns Received Qty and Billed Qty; hidden otherwise | `column_invisible="parent.state != 'purchase'"` |
| Product is fixed once the order goes for approval | `6b1fd577a62994a5e39a3530` | Purchase Orders | Status is To Approve, Purchase Order or Cancelled | the Order Lines column Product read-only | `product_id` `readonly="state in ('purchase', 'to approve', 'cancel')"` |
| Unit is fixed once the order is confirmed | `6b1fd578050e3b2a11d0c541` | Purchase Orders | Status is Purchase Order or Cancelled | the Order Lines column Unit read-only | `product_uom_id` `readonly="state in ('purchase', 'cancel')"` |
| Unit Price and Discount are fixed once billed | `6b1fd5816833155b66a62ed7` | Purchase Order Lines | Billed Qty > 0 | Unit Price, Discount read-only | `readonly="qty_invoiced != 0"` — > 0 here: nothing bills a negative quantity, and an empty Billed Qty must not lock the price |
| Received Qty comes from the receipt for goods | `6b1fd5836833155b66a62ed9` | Purchase Order Lines | Product Type is Goods or Combo | Received Qty read-only | `readonly="qty_received_method != 'manual'"` — `stock_moves` for goods with `purchase_stock`, none for a combo |
| A cancelled order's lines are closed for editing | `6b1fda32e65be97d24837980` | Purchase Order Lines | Order Status is Cancelled | the whole line read-only | as the first row, for a line opened as its own record |
| Received and Billed show only on a Purchase Order | `6b1fda34e65be97d24837982` | Purchase Order Lines | Order Status is Purchase Order | shows Received Qty and Billed Qty; hidden otherwise | the line form's `invisible="parent.state != 'purchase'"` (`:316-317`) |
| Product is fixed once the order goes for approval | `6b1fda36e65be97d24837984` | Purchase Order Lines | Order Status is To Approve, Purchase Order or Cancelled | Product read-only | as above |
| Unit is fixed once the order is confirmed | `6b1fda377b41a95eb722affc` | Purchase Order Lines | Order Status is Purchase Order or Cancelled | Unit read-only | as above |

The four on Purchase Orders name **columns of the Order Lines table** (`childControlIds` on the relation's entry),
which no rule in this app had done before. **They act only in the order's form**: the owner's browser check showed
the myMouse line, opened as its own record, letting Product be changed (test 38). So the same four also sit on
Purchase Order Lines, standing on a hidden *Order Status* lookup of the order — Sales' Order Lines carry the same
lookup — as Odoo's line carries its order's `state`. The six line rules pass hap-cli's form check (tests 37, 44).

## 4 · Automations

| Workflow | Id | Trigger | Does |
|---|---|---|---|
| **A** · Purchase Order Lines: To Bill follows the quantities | `6b1fb644a7d279fdd1b0fe7e` | a line made, or its Quantity, Received Qty, Billed Qty, Product or Display Type changed | On a line whose order is a **Purchase Order** (its *Order Status*): a Service line gets To Bill = Quantity − Billed, any other Product line Received − Billed. Everything else — a heading, a note, or a line of an order not confirmed — 0 (decision 26) |
| **J** · Purchase Orders: the lines' To Bill follows the Status, with *Purchase Order Lines: To Bill (one line)* | `6b1ff9c37550ca82e61e1cae` + `6b1ff9e17550ca82e61e3398` | the order's Status changed | for each of the order's lines in turn: read the line's order, then A's three paths. B then follows the new To Bill. Added 14 Dec, late (decision 26): HAP starts no workflow when a lookup's value changes, so A cannot see the order's Status change by itself |
| **K** · Purchase Order Lines: a line made without the form gets its product's Unit and Taxes | `6b1ffbe437de72479dfea939` | a line made | reads the variant and its product, then fills Product Template, Unit (the product's) and Taxes (its Purchase Taxes), each only where empty. Added 14 Dec, late (decision 27) |
| **B** · Purchase Orders: Billing Status follows the lines | `6b1fb673a7d279fdd1b105a4` | a line made, or its To Bill changed (so A starts it) | gets the line's order and runs the sub-process **Purchase Orders: Billing Status (one order)** `6b1fb68c7550ca82e6155170`: not a Purchase Order → Nothing to Bill; a Product line with To Bill ≠ 0 → Waiting Bills; else a bill exists → Fully Billed; else Nothing to Bill |
| **C** · Purchase Orders: Billing Status when the Status changes | `6b1fb7f737de72479dfaf7d8` | the order's Status changed | the same logic as B's sub-process, written out in the workflow |
| **D** · Purchase Orders: Billing Status when a line is deleted | `6b1fb8897550ca82e615834a` | a line deleted | gets the order; if it is a Purchase Order, the same logic. **Not tested** — deleting was not approved |
| **E** · Purchase Orders: an order made without the form gets the form's defaults | `6b1fb6bc7550ca82e6157160` | an order made with no Status (only the API does that) | Status RFQ and Billing Status Nothing to Bill; and, each only where empty: Order Deadline now, Buyer = who made it, Payment Terms and Fiscal Position from the vendor |
| **F** · Purchase Order Lines: a line made without the form gets the form's defaults | `6b1fb91e7550ca82e61acb11` | a line made | Discount, Received Qty and Billed Qty 0 where empty, so the formulas compute |
| Confirm Order · Cancel · Create Bill | §3 | Requested action | §3 |

**Inventory, added 14 Dec 2026 (§6.1):**

| Workflow | Id | Trigger | Does |
|---|---|---|---|
| **G** · Inventory - Purchase Order creates Receipt, with *Inventory Sub - Purchase line to Stock Move* | `6b1fcb097550ca82e61c1ab7` + `6b1fcb3c7550ca82e61c1d24` | Status becomes Purchase Order | unless a receipt that is not cancelled exists: one receipt on *Shah Alam: Receipts* (Vendors → WH/Stock), a move per goods line, both Ready |
| **H** · Inventory - Received quantity to Purchase | `6b1fcb477550ca82e61c367e` | a move with a Purchase Order Line becomes Done | the line's Received Qty = the Quantity of its done moves; A then moves To Bill |
| **I** · Inventory - A cancelled purchase order cancels its open receipts, with *Inventory Sub - Cancel one purchase receipt* | `6b1fcb4a7550ca82e61c36a6` + `6b1fcb5e7550ca82e61c3789` | Status becomes Cancelled | its receipts not done or cancelled, and their moves not done, become Cancelled |

**One more leftover, deleted 14 Dec, late** (owner's decision 29): *ZZ obsolete – Purchase Order Lines: To Bill (one
line), empty leftover of a rolled-back build* `6b1ff9c9a7d279fdd1bd054a` — an empty, unpublished inner flow a refused hap-cli batch left
behind. Re-read empty and unreferenced first; J and its own per-line flow read back intact after, and the P00005
Status cycle (test 49) passed again once J's per-line paths were named and J republished.

**The two leftovers were deleted on 14 Dec 2026** (owner's decision 7): *Purchase Order Lines: what is left to bill*
`6b1fa9ce7550ca82e614beee` (never published — the first batch put the goods and heading nodes inside the service
path) and *Purchase Orders: Billing Status follows the Status* `6b1fb7679f49f7a967f9e752` with its copied
sub-process `6b1fb76b9f49f7a967f9e78e` (published, did nothing — test 9). The original sub-process
`6b1fb68c7550ca82e6155170`, which shares node ids with the copy, read back intact. **Two more were found and not
deleted**: empty, unpublished sub-processes also named *Purchase Orders: Billing Status (one order)*,
`6b1fa9f19f49f7a967edbb60` and `6b1faa14a7d279fdd1b02e4e`, left by the first session's failed batches — **deleted the same
evening** on the owner's word (decision 21).

## 5 · Views

| View | Id | Filter | Columns | Odoo |
|---|---|---|---|---|
| All | `6b1fa8816833155b66a6260e` | — | every field | (made with the worksheet) |
| **Requests for Quotation** | `6b1fb87d6833155b66a62c06` | none — every order | Order Reference · Vendor · Buyer · Order Deadline · Source · Total · Status | `purchase_rfq`, domain `[]` |
| **Purchase Orders** | `6b1fb87ee65be97d248375c5` | Status = Purchase Order | Order Reference · Confirmation Date · Vendor · Expected Arrival · Buyer · Source · Total · Billing Status | `purchase_form_action`, domain `state = purchase` |

Both sort by Order Reference, newest first (Odoo: priority, then newest), carry the four buttons on the record, and
have quick filters on Status / Billing Status, Vendor and Buyer — the nearest to Odoo's *Waiting Bills*, *Bills
Received* and *My Orders* filters.

## 6 · Not built now

| What | Why |
|---|---|
| ~~Inventory receipt~~ | **Built 14 Dec 2026** on the owner's go-ahead — §6.1 |
| Send RFQ · Send PO · Print · Acknowledge · Upload Bill | Not asked for; RFQ Sent is reachable only by hand until Send RFQ exists |
| Two-step approval (To Approve, Approve Order) and Lock / Unlock | Odoo's defaults are off (`po_double_validation`, `lock_confirmed_po`) |
| Bill line → order line link (`purchase_line_id`) | Would be a second append on Invoice Lines; Billed Qty is stored instead (DECISIONS, 14 Dec) |
| Sections and notes carried onto the bill | Odoo carries a section just before the next billed line; here only Product lines with something to bill go across |
| `_add_supplier_to_product` (the vendor added to the product's vendor list on confirmation) | Products has no vendor list |
| ~~Interaction rules~~ | **Built 14 Dec 2026** through hap-cli — §3.1 |
| Field permissions for the four accounting roles | Role permissions were not approved; Purchase sits at HAP's default for all four (own records, add, delete own, export) |

### 6.1 · The Inventory receipt — built 14 Dec 2026

From `purchase_stock`: `_create_picking` (`purchase_order.py:377`), `_prepare_picking` (`:360`),
`_prepare_stock_moves` (`purchase_order_line.py:206`) and `_compute_qty_received` (`:52`, `qty_received_method =
'stock_moves'`). Built as planned below, through the MCP: the two appends (Transfer gained *Purchase Orders*, Stock
Moves gained *Purchase Order Lines* — each worksheet's earlier controls and views read back with the same ids,
names and settings; their listing came back in form order rather than creation order, and no before-snapshot of
layout was taken), and workflows **G**, **H** and **I** (§4).

- **Validate is a button**, so the owner pressed it on TEST receipt **WH/IN/00386** (P00003, 5 units): it posted,
  **H** set Received Qty 5 and P00003 went to Waiting Bills (test 31). The product costs 0 and the price was 0, so
  the stock value posted is 0.00 and no journal item was booked.
- **Not built:** Odoo's refusal to cancel an order whose receipt is done (`purchase_stock` `button_cancel`, `:188`);
  returns to the vendor subtracted from Received Qty; a warehouse on the order (always Shah Alam); the receipt's
  Scheduled Date from Expected Arrival (it is the time of confirmation).
- **Not tested:** a services-only order makes no receipt (path built).

What follows is the plan it was built from.

Mirror the two sales-side workflows: *Inventory - Sales Order creates Delivery* `6afaa371714186313dc33390` and
*Inventory - Delivered quantity to Sales* `6afaa3f6714186313dc344f9`.

1. **Two appends.** On **Transfer** `6ac303825e337edf2bf1b7b4`: a relation **Purchase Order** (`purchase_id`) →
   Purchase Orders, two-way, whose reverse on Purchase Orders is **Receipts** with a **Receipt Count** roll-up. On
   **Stock Moves** `6ac3228d6f62fbbb4fe6e613`: a relation **Purchase Order Line** (`purchase_line_id`) → Purchase
   Order Lines, two-way. Both are additions only — Transfer already has *Sales Order*, Stock Moves *Sales Order Line*.
2. **"Purchase Order creates Receipt"** — on Status = Purchase Order, unless the order has a receipt that is not
   cancelled: the goods lines (Display Type Product, Product Type Goods, Quantity > 0); the warehouse's operation
   type with Operation Category **Receipt** and Active; a Transfer in Draft with Contact = Vendor, Scheduled Date =
   Expected Arrival (or now), Source Document = the reference, Purchase Order, Operation Type, and the type's default
   source (Vendors) and destination (WH/Stock) locations, Stock Validation Message "OK"; one Stock Move per goods
   line (Description, Demand = Quantity, Product, Unit, the two locations, Transfer, Operation Type, Purchase Order
   Line, Unit Price (Service) = the line's price, Source Document); then moves and transfer to **Ready** — an
   incoming move from a vendor needs no reservation.
3. **"Received quantity to Purchase"** — when a receipt becomes Done: for each done move with a Purchase Order Line,
   Received Qty = the sum of the line's done move quantities (in the line's unit). Workflow A then moves To Bill
   and the Billing Status follows.
4. **"A cancelled purchase order cancels its open receipts"**, mirroring `6b10ae657550ca82e6bcedd7`.
5. Tests on a TEST product, with the owner's approval to post TEST stock — and to delete it afterwards.

## 7 · Differences from Odoo

1. **Billed Qty is stored**, grown by Create Bill. A bill cancelled or deleted later does **not** lower it, where
   Odoo recomputes `qty_invoiced` from the bill lines that are not cancelled.
2. **Create Bill refuses** when nothing is waiting, with a notice. Odoo 19.0 makes a bill anyway (with zero
   quantities).
3. **Only Product lines with something to bill go onto the bill**; Odoo 19.0 carries every line, at `qty_to_invoice`
   (zero included), and a section before the next line.
4. **The *Requests for Quotation* view shows every order**, as Odoo's action does — not only RFQs.
5. **Received Qty comes from receipts since 14 Dec 2026** (§6.1); since the rules of §3.1 it can be typed only on a
   service line or a line with no product (Odoo: service lines only). Every receipt goes to the
   Shah Alam warehouse; a done receipt does not stop Cancel; returns are not subtracted.
6. **A refusal is a notice** to the person who asked, not a dialog. Whether it reaches the person who pressed the
   button (rather than "the workflow") is a browser check.
7. **The bill's owner is the order's Buyer**; Odoo has no owner. The first test bill (from P00002, made before this
   was added) has no owner.
8. **RFQ Sent and To Approve exist but nothing moves an order into them** (no Send RFQ, no double validation).
9. ~~To Bill follows the quantities on any order~~ — **fixed 14 Dec, late (decision 26)**: 0 unless the order is a
   Purchase Order, as Odoo (`purchase_order_line.py:177-184`). Workflows run a few seconds behind a Status change, so a
   line read the moment after can still show the old value.
10. ~~Picking a product fills neither Unit nor Taxes~~ — **fixed 14 Dec, late (decision 27)**: both come from the product,
   as Odoo (`:402`, `:153`). Still different: the Taxes are not mapped through the order's Fiscal Position, as Odoo's
   `_compute_tax_id` does.

## 8 · Tests — 14 Dec 2026, through the Nocoly MCP

Records named `TEST …` or with Vendor Reference `TEST Purchase 24 - order N`. Every write was read back.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | P00001 goods line: Received Qty 0 → 4 → 5 → 6 | To Bill 4, 5, 6 (received − billed) | **Pass** |
| 2 | P00002 service line made by API, Quantity 3 | To Bill 3 (ordered − billed) | **Pass** |
| 3 | P00002 note line made by API with only Description and Display Type | Discount, Received Qty, Billed Qty 0 (F); To Bill 0 (A) | **Pass** |
| 4 | P00002 made by API with Vendor and Vendor Reference only | Status RFQ, Nothing to Bill, Order Deadline now, Buyer = maker, Payment Terms 15 Days (the vendor's) | **Pass** |
| 5 | Fiscal Position from the vendor | the order gets the vendor's Fiscal Position | **Pass** (decision 25, late on 14 Dec) — TEST vendor *TEST Purchase vendor with a fiscal position* `c8ab9ba0-1a66-4054-a39a-44706f87dacf` (Fiscal Position *Foreign Trade*, no TIN, no State, no company, so Contacts' own workflows only filled its defaults); TEST **P00006** `1c395976-69ee-4603-9213-c7874338f524`, made with no Status and no defaults: E gave it Foreign Trade, RFQ, Nothing to Bill, an Order Deadline and the Buyer, and left Payment Terms empty as the vendor has none |
| 6 | A line change on an order with no Status (P00001) | Nothing to Bill (B) | **Pass** |
| 7 | A line change on a Purchase Order with 6 to bill (P00001) | Waiting Bills (B) | **Pass** |
| 8 | Confirm Order from RFQ Sent (P00001) | Purchase Order, Confirmation Date now, request cleared | **Pass** — so the stored "RFQ or RFQ Sent" condition holds both values, though it reads back as RFQ only |
| 9 | Billing Status after test 8 through *Billing Status follows the Status* (copied sub-process) | Waiting Bills | **Fail** — it did nothing; replaced by C |
| 10 | Status → To Approve (C) | Nothing to Bill | **Pass** |
| 11 | Confirm Order on P00002 with a Product line without product | stays RFQ, no Confirmation Date, request cleared, notice | **Pass** (the notice cannot be seen through the API) |
| 12 | The line turned into a note, Confirm Order again (P00002) | Purchase Order, Confirmation Date, Waiting Bills (C: 3 service days) | **Pass** |
| 13 | Confirm Order from RFQ (P00001) | Purchase Order, Waiting Bills | **Pass** |
| 14 | Confirm Order on a Purchase Order (P00001) | nothing changes, request cleared | **Pass** |
| 15 | Create Bill on P00002 | draft Vendor Bill: vendor, 15 Days, source P00002, Purchases journal, today, Tax Excluded, Auto-post No, Not Paid; one line 3 × 900.00, account 610200, 2,700.00; line Billed 3, To Bill 0; order Fully Billed, Bill Count 1 | **Pass** — owner empty; fixed by v2 |
| 16 | Create Bill on P00002 again (Fully Billed) | no bill, request cleared | **Pass** |
| 17 | Create Bill on P00001 (6 received × 290.00, 10% G) | 1,740.00 + 174.00 = 1,914.00; due 13 Jan 2027 from 30 Days; owner = Buyer; Fully Billed | **Pass** |
| 18 | Received 6 → 10, then Create Bill on P00001 | Waiting Bills; a second bill 4 × 290.00 with 10% G = 1,276.00; Billed 10, To Bill 0; Fully Billed; Bill Count 2; the two bills add up to the order's 3,190.00 | **Pass** |
| 19 | Cancel P00002, whose bill is a draft | Cancelled, Nothing to Bill | **Pass** |
| 20 | Cancel P00002 again | nothing changes, request cleared | **Pass** |
| 21 | Cancel an order with a Posted bill | refused, notice | **Not run** — posting books journal items in the live ledger; the owner chose to leave it untested (decision 24 (b)) |
| 22 | View *Purchase Orders* | only Status Purchase Order | **Pass** — P00001 only, while P00002 was To Approve and later Cancelled |
| 23 | View *Requests for Quotation* | every order | **Pass** |
| 24 | The four buttons in the browser (owner, 19:05–19:10) | each enabled only at the right Status; each writes Requested action (Set to Draft acts itself) | **Failed, then fixed.** Create Bill (test 33) and **Set to Draft** (P00004, Cancelled → RFQ at 19:07:50) work. On an RFQ, **Confirm Order and Cancel were greyed out** (owner's screenshot): their conditions listed the right statuses but joined them with **AND** inside the group, so they could never hold. **Fixed 14 Dec 2026 through hap-cli** — the joins set to OR, nothing else changed (field-by-field diff of all four buttons against the backup). The server's per-record check now gives RFQ → Confirm Order, Cancel · Cancelled → Set to Draft · Purchase Order → Cancel, plus Create Bill while Waiting Bills. **Re-run:** the owner pressed Confirm Order on P00004 at 19:19:14 — passes (test 34), and Cancel on P00004 at 19:27:22 — passes (test 35). **All four buttons now pass in the browser** |
| 25 | A line deleted (D) | Billing Status worked out again | **Pass** (decision 24 (b)) — a TEST service line `a1d0be86-df12-4cd1-8891-fba8dd6c908d` added to P00001 made it Waiting Bills; deleting it ran D at 20:26:42 (*A line is deleted* → the order → *Is it a confirmed purchase order?* → **Fully Billed**). The change is logged under the account that deleted the line, not under the workflow |
| 26 | The notices reach the person who pressed the button | — | **Pass** — the run history of *Confirm Order*'s refusal on P00002 (17:39:12, `hap approval history-detail`) shows its notice node *Tell who asked* (type 27) delivered at 17:39:13 to **Boon Hong Chai (Travis)**, the account that wrote the request; a press in the browser writes the request as the person pressing (record logs, tests 33–35). Not yet opened in the inbox — and seen in the browser check by Claude in Chrome, late on 14 Dec: in the **Workflow** inbox (the lightning icon, not the bell), *"【Tell who asked】P00002 was not confirmed: some order lines are missing a product, you need to correct them before going further."* |

**Inventory receipt — 14 Dec 2026, evening** (TEST product *[TEST-PUR-RCPT] TEST Purchase receipt item*, Goods,
cost 0, not for sale; lines at price 0):

| # | What | Expected | Result |
|---|---|---|---|
| 27 | Confirm P00003 (5 units, no Unit on the line) | receipt WH/IN/00386 on *Shah Alam: Receipts*, Vendors → WH/Stock, linked to P00003, Ready; one move of 5 in **Units, the product's unit**, linked to the line, Ready | **Pass** (the record read and the line's *Stock Moves* show the links; the listing shows them empty) |
| 28 | Confirm P00004 (2 units, Unit = Units on the line) | receipt WH/IN/00387, one move of 2 in the line's Unit | **Pass** |
| 29 | Cancel P00004 | WH/IN/00387 and its move Cancelled; WH/IN/00386 untouched | **Pass** |
| 30 | P00003 to To Approve and back to Purchase Order by API, with a Ready receipt | no second receipt; Billing Status Nothing to Bill | **Pass** |
| 31 | Validate WH/IN/00386 in the browser (owner, 19:05) | stock posted; Received Qty 5 (H); To Bill 5; Waiting Bills | **Pass** — receipt Done and posted, move Done with quantity 5 and value 0.00; line Received 5; P00003 Waiting Bills at 19:05:18 |
| 33 | **Create Bill pressed in the browser** on P00003 (owner, 19:05:31) | the button writes Requested action; a draft bill of 5 × 0.00, owner the Buyer; Billed 5, To Bill 0; Fully Billed | **Pass** — the record log shows the request written by the owner, cleared by *Create Bill*, bill `d1196d04-4943-4ef2-bc7e-62d63c3d60d0` linked, Fully Billed at 19:05:48. The first test of a Purchase button in the browser |
| 34 | **Confirm Order pressed in the browser** on P00004 after Set to Draft (owner, 19:19:14) | the button writes Requested action; Purchase Order; a **new** receipt with one move of 2, Ready, while the cancelled WH/IN/00387 is kept (Odoo's `_create_picking`, `purchase_stock` `:382`, makes a new picking only when every old one is done or cancelled); Nothing to Bill, as nothing is received yet | **Pass** — the record log shows the request written by the owner and cleared by *Confirm Order* at 19:19:19 (Status Purchase Order, Confirmation Date 19:19:19); receipt **WH/IN/00388** `64993418-6c8d-4d3e-9d77-b7a9990a0c6e` made at 19:19:24, Ready, on P00004's *Receipts* beside WH/IN/00387; move `1c98a2e5-7f7f-4eaa-b681-8e2962448e65`, 2 Units, Vendors → WH/Stock, Ready, on the line's *Stock Moves* beside the cancelled one; Billing Status Nothing to Bill |
| 35 | **Cancel pressed in the browser** on P00004, a Purchase Order with a Ready receipt and no bill (owner, 19:27:22) | the button writes Requested action; Cancelled; the open receipt and its move Cancelled; the cancelled WH/IN/00387 and P00003's done WH/IN/00386 untouched; Nothing to Bill | **Pass** — the record log shows the request written by the owner and cleared by *Cancel* at 19:27:27, Status Purchase Order → Cancelled; WH/IN/00388 and its move `1c98a2e5-…` Cancelled at 19:27:33; WH/IN/00387 last changed 18:58:10, WH/IN/00386 still Done, last changed 19:05:01; Billing Status Nothing to Bill |
| 32 | A services-only order confirmed | no receipt | **Pass** — P00005 (test 44): confirmed, no transfer names it |

**Rules, `nullzero` and the Tax rate filter — 14 Dec 2026, evening, through hap-cli** (§2, §3.1):

| # | What | Expected | Result |
|---|---|---|---|
| 36 | The six rules saved with `save-rule` | each reads back with its condition and targets; the four on Purchase Orders keep their column targets | **Pass** |
| 37 | hap-cli's form check — `record update` without `--ignore-rules`, which runs the worksheet's rules before sending — on TEST lines | refused: Unit Price on P00001's myMouse line (Billed 10), Discount on P00002's service line (Billed 3), Received Qty on P00004's goods line; let through: Unit Price on P00004's line (Billed 0), Received Qty on a note line | **Pass** — the three refusals each name the right rule and send nothing; the two writes stored the value already there and the lines read back unchanged |
| 38 | The four Purchase Orders rules in the browser (owner, 14 Dec, evening) | a new order shows no Received or Billed column; P00001 shows them, with Product and Unit locked; P00002 (Cancelled) lets no line be changed | **Fail, fixed** — P00001's Order Lines show Received Qty and Billed Qty (screenshot); but the myMouse line **opened as its own record let Product be changed** (screenshot, the picker open): the order rules reach only the order's form. Fixed by tests 43–44; the rest is test 45 Then seen whole in the browser check by Claude in Chrome, late on 14 Dec: P00001 shows Received and Billed, its Product and Unit cells are marked read-only, and the line opened on its own has Product, Unit, Unit Price, Discount and Received Qty read-only |
| 43 | *Order Status* lookup on Purchase Order Lines and the four order-status rules there | appended with every existing control unchanged; rules read back | **Pass** — `6b1fda2ca62994a5e39a35a6` appended (21 existing controls unchanged); the four rules read back. The six existing lines read empty on both read paths and a filter on it matches none: **not backfilled** (BUILDING, 23 Sep) |
| 44 | TEST **P00005** (*TEST Purchase 24 - order 5 (services only)*, `011ca266-6bc4-4455-a60d-460f8e4436f7`) with one service line (`c1cfd3ac-bf04-4cc0-85aa-6b0e71dbb858`), through RFQ → Confirm Order → Cancel, by *Requested action*; hap-cli's form check at each step | Order Status RFQ → Purchase Order → Cancelled on the line; Product accepted on the RFQ; Product and Unit refused, Sequence accepted on the Purchase Order; everything refused once Cancelled; no receipt; Waiting Bills, then Nothing to Bill | **Pass** — the lookup filled at creation and followed both changes; each refusal named the right rule; no transfer for P00005 (test 32); Billing Status Waiting Bills at confirmation, Nothing to Bill a few seconds after Cancel Test (a)'s Product write also re-applied the form's follow-on defaults — hap-cli does that unless `--no-defaults` — and set the line's Description to the product's name and Unit Price to 900; both were put back (TEST prefix, 0.00) |
| 46 | The six lines made before the *Order Status* lookup | the lookup filled | **Pass** — each line moved to P00006 (an RFQ) and back to its own order; each read RFQ on the way and its own order's Status after (P00001 and P00003 Purchase Order, P00002 and P00004 Cancelled). Re-saving the same link does not fill a lookup (BUILDING), changing it does. Every amount and every order's statuses read back unchanged |
| 45 | The browser again: P00002 (no Received or Billed column, no line can be changed), a new order (no Received or Billed column), P00005's line opened as its own record (fully read-only) | — | **Pass** (the browser check by Claude in Chrome, late on 14 Dec, 16 checks, all pass, nothing saved): P00002 has no Received or Billed column, no *+ Record*, no editable cell, and its line opened alone is all read-only; P00005's line likewise; a new order shows no Received or Billed column; P00006 (RFQ) shows Foreign Trade and none of the two columns; the buttons are enabled exactly as set (P00001 Cancel only, P00002 Set to Draft only, P00006 Confirm Order and Cancel) |
| 47 | **Tax in the open form** (the live fix of decisions 11–12): a new line on P00006, not saved — myMouse, 1 × 100, *10% G* | Subtotal 100.00, Tax 10.00, Total 110.00 before saving | **Pass** (the browser check by Claude in Chrome, late on 14 Dec); discarded at the draft prompt, P00006 still has no line |
| 48 | The Taxes picker offers only active purchase taxes | one *10% G* (the Purchases one), not two | **Pass** — the owner's screenshot of a new line on P00006: *10% G*, *8% S*, *5% G*, *0% NA* — exactly the four active Purchases taxes the Taxes worksheet holds. Set after the check above found both the Sales and the Purchases *10% G* offered |
| 49 | To Bill follows the order's Status (decision 26): P00005's service line, through Status RFQ → Confirm Order → Cancel, each read once the workflows settled | 0 · 1 and Waiting Bills · 0 and Nothing to Bill | **Pass** — J ran once per change, with its per-line flow. First tried by letting A watch the line's *Order Status* lookup: the lookup followed the order, A never ran — undone |
| 50 | A on an RFQ: a service line of 2 made on P00006 through the API | To Bill 0 (it was the quantity before) | **Pass** — `f17f690e-9e80-4940-bc83-c1cf2f4fe10c` |
| 51 | The form's defaults (hap-cli applies them as the form would): a line on P00006 with only myMouse | Product Template myMouse, Unit Units, Taxes the **Purchases** *10% G* | **Pass** — `f73577f6-bab6-4749-9b83-1c1dd70b1034`; Total 638.00 for 2 × 290 |
| 52 | K, through the API with no defaults: myMouse; and the service *Onsite Support Day* | myMouse: Template, Units, 10% G · service: Template, Days, no tax (its product has no Purchase Taxes) | **Pass** — `f88beed7-84ac-4f4b-a6b0-bdfbd96af722`, `f17f690e-9e80-4940-bc83-c1cf2f4fe10c`; F filled Discount 0 on both |
| 53 | In the browser: picking a product on a new line fills Unit and Taxes | Units and *10% G* for myMouse | **Pass** — the owner's screenshot of a new line on P00006: Unit *Units*, Unit Price 290.00, Taxes *10% G* — myMouse's own Unit and Purchase Tax (its product record holds only that one); the owner added *8% S* as a second tax, which the field allows, as Odoo's `tax_ids` does. Not saved: P00006 still has 3 lines |
| 54 | **A tax filled in by the product shows in the open form** (owner's screenshot: Tax 0.00, Total 290.00 on a new myMouse line): hidden lookup *Tax rate (first tax)* `6b2001117b41a95eb722bc13` and Total's rate `R + (U + L × (1 − min(1, |U| × 10000))) × (1 − min(1, |R| × 10000)) × (1 − min(1, N))`, as on Sales' lines (16 §13.1) | the open form shows Tax 29.00, Total 319.00 for 1 × 290 with *10% G*; every saved figure unchanged | **Pass** — the owner's browser look: Tax 29.00, Total 319.00 before saving. Saved figures: all 10 purchase lines and 6 purchase orders read back identical, and a TEST line recomputed right (3 × 290 → 957.00, back to 638.00). Tried on Sales' lines too and put back there: a line inside the order's table does not fill the lookup before the save (16 §13.1) |
| 39 | `nullzero "1"`: Discount cleared on P00002's service line (3 × 900, no tax) | Subtotal and Total 2,700.00, Tax 0.00 — with `"0"` all three would be empty | **Pass**; Discount put back to 0, P00002's totals unchanged |
| 40 | Tax rate filter and live rate, on the same line: *25 Per Card* (Custom Formula) alone; with *10% G*; no tax | rate 0, count 1, Total 2,700 · rate 10, count 1, Total 2,970, Tax 270 · 0, 0, 2,700 | **Pass** — put back to no tax. The app has no Fixed tax and its three Custom Formula taxes have no Amount, so today the filter changes no figure; it guards the next one |
| 42 | The dates on Purchase Orders in the browser (owner's screenshot of P00001) | the day of the month | **Fail, fixed** — Confirmation Date read *2026-12-Mo 17:39*: Order Deadline, Expected Arrival and Confirmation Date carried a custom display format `yyyy-MM-dd HH:mm`, whose `dd` the browser reads as the weekday. Set to the app's standard `showformat "0"`, as every date on Orders and Invoices (version-pinned, 22 controls compared, only the three changed); to be seen again in the browser. The same screenshot shows the buttons right: on a Fully Billed Purchase Order only Cancel is enabled. P00001's Order Deadline was empty — it was made through the API before workflow E existed — and was filled with its creation time, 14 Dec 16:29 Seen in the browser check by Claude in Chrome, late on 14 Dec: *2026-12-14 16:29* and *2026-12-14 17:39* |
| 41 | Every TEST amount after the three saves | unchanged | **Pass** — 6 lines and 4 orders compared; the note line's Total and Tax went from empty to 0.00 (`nullzero`; Odoo gives a note line 0) |

**49 pass · 4 fail (test 9, replaced and deleted; test 24, two button conditions — fixed, and all four buttons then pass in the browser, tests 33–35; test 38, the order rules did not reach a line opened as its own record — fixed by 43–44; test 42, a date format — fixed) · 1 not run — 21, the owner's choice.** No journal item was booked by the
four draft bills or the receipts (Journal Items re-checked after test 34: the newest is from 9 Dec 2026, 192 in all).

### Found while building

- **`batch_create_process_nodes`: give every node an explicit `prevNode`.** Without it a node follows the previous
  item in the array, and that overrides `parentNode` — the first lines workflow lost its branch structure that way.
  A path is addressed by its alias as `prevNode`. An existing node cannot be edited (*"如需修改请先删除原节点"*).
- **A published sub-process cannot be reused** from another workflow (`use_existing` refused), and `copy` made a
  sub-process that runs without effect. Write the logic out, or give each workflow its own `create` sub-process.
- **A workflow's update starts other workflows** (A → B, Confirm → C, Create Bill → A → B). A branch with
  `allMatch` runs every matching path, and a path with no filter always matches — both defaults workflows use that.
- **A condition `in [a, b]` reads back as `eq a`** but stores both (test 8).
- **A record made by a workflow has no owner** unless a node sets it.
- **hap-cli runs a worksheet's rules before it sends a record write** and refuses what the form would
  (`hap guide record 7.2`), so a line rule can be tested from the terminal; the refused write sends nothing.
  `--no-workflow` is refused on these writes (*"workflows will run whatever this command does"*).
- **A version-pinned control save also stores the relation's copy of its target's controls** (`relationControls`)
  as sent: after the Purchase Order Lines save, the copy of Purchase Orders' Buyer default read back with different
  JSON spacing while Purchase Orders' own Buyer control was unchanged. A roll-up's `sourceControl` and a relation's
  copy also echo a change made on the other worksheet (`nullzero`). Neither is a change; `common.control_signature`
  ignores both.
- **The rules, `nullzero` and live-tax steps ran from one-off scripts** built on `common.py` (`upsert_rules`,
  `pinned_write`, `ensure_live_rate`), not committed — only `.md` files and `ids.json` were approved for commits.
- **The date-time controls `create_worksheet` made carry `showformat "yyyy-MM-dd HH:mm"`**, which the browser renders
  with the weekday in place of the day (*2026-12-Mo*). The app's own dates carry `"0"`; set that (test 42).
- **hap-cli's form defaults use the machine's clock**: *now* came out 8 hours early (the cloud container runs on
  UTC) — P00005's Order Deadline read 12:01 for an order made at 20:01, corrected by hand. And `record create`
  fills the form's defaults into fields a rule hides (Received and Billed on a new line), then refuses its own
  write; `--ignore-rules` creates the line as the API would, and workflow F fills the two.
- **A rule on the order naming the lines' columns acts only in the order's form** — open the line on its own and
  it is gone. Put the rule on the lines as well, standing on a lookup of the order's Status (test 38, 43–44).
- **hap-cli's `record update` re-applies the form's follow-on defaults** unless given `--no-defaults`: writing a line's
  Product, even unchanged, reset its Description and Unit Price (test 44). Use `--no-defaults` for a surgical write.
- **A workflow started by a deletion logs its changes under the account that deleted the record** (test 25).
- **A workflow run can be read node by node** — `hap approval history --process-id …` then `history-detail` — which
  shows a notice node's recipient and delivery time (test 26).
- **HAP starts no workflow when a lookup's value changes** — the line's *Order Status* followed its order, and a
  workflow watching it never ran (test 49). Start from the record that changed and walk to the others.
- **hap-cli `batch-add` query steps:** a *Record ID* condition needs `"type": 2`; a relation "is" was stored with
  comparison 9 where C's working one has 33 — rewrite it with `save-get-more` / `save-search` in stored form; a
  relation has no `empty` comparison in the CLI, though the server stores one (`conditionId` 32) — build a placeholder
  and save the path with `node save --type 2`. A refused batch can leave an empty inner flow behind (decision 29).
- **Workflow notices land in the Workflow inbox** (the lightning icon), not the System inbox under the bell.
- **A worksheet link needs its section**: `…/app/<app>/<worksheet>/<view>` without a row opened another page (the
  CRM pipeline dashboard); `…/app/<app>/6b1fa86eaf1ecb19308211b1/6b1fa8816833155b66a6260a` opens Purchase Orders.
- **The listing drops a relation appended after the fact** — Invoices' Purchase Orders reads empty in
  `get_record_list` while a filter on it matches and the order's Bills lists the bill. Cross-check, as CLAUDE.md says.

From the first session (carried over from the superseded `CONTEXT.md`):

- **No hap CLI in the cloud container at first**; the build went through the Nocoly MCP. **Later the same day hap-cli 0.9.24
  was installed into `~/.hap-venv` from PyPI and works through the session's proxy, which injects the Nocoly
  credential**: `hap auth login nocoly --token <placeholder> --profile nocoly`, then `hap --profile nocoly …`
  (whoami: Boon Hong Chai (Travis), org Nocoly). It reads and saves custom actions (`worksheet custom-actions`,
  `create-custom-action --btn-id … --config …`) and rules (`worksheet rules`, `save-rule`), which the MCP cannot.
- **A button's enable condition inside a group joins its conditions by each condition's own `spliceType`**
  (1 AND, 2 OR); the group's `spliceType` only joins it to the next group. `worksheet custom-actions --record-id`
  needs `--view-id` and answers through each button's `disabled` flag.
- **The Nocoly MCP has no business-rule tool** — rules can be neither read nor created — and **cannot read a
  worksheet's custom buttons** once made. hap-cli can (above).
- **`trigger_workflow` cannot run a button workflow** (*"text must not be null"*) — hence *Requested action*.
- **`create_worksheet` cannot set** a relation's picker filter, a roll-up's filter or a formula's `nullzero`
  (formulas store `nullzero "0"`); those need the browser — or hap-cli's version-pinned save, as decisions 11–12 did.
- **Form defaults** (static, from a relation, now, the current user) **do not apply to API-made records** — hence
  workflows E and F.
- **`update_worksheet` refuses a type change** (*"不允许修改字段类型"*) and saves nothing.
- **A roll-up node:** `count` with `worksheetId` was refused (*"config.target 必填"*) and `filled` is not a valid
  method here; `count` with `target` = a `get_multiple` node works.
- **Appending to Invoices proved clean**: 148 → 149 controls, the only new one *Purchase Orders*, nothing changed,
  views unchanged — compared id by id before and after. Contacts, Payment Terms and Taxes gained nothing from the
  one-way relations (re-read).
