# 28 · Repair — requirements, build and tests

| | |
|---|---|
| Odoo models | `repair.order` · `repair.tags` · the order's parts, which Odoo keeps as `stock.move` with `repair_id` and `repair_line_type` |
| Odoo menus | Repair › **Repair Orders** · Configuration › **Repair Tags** |
| Reference | **[19.0]** the source only: `addons/repair/models/repair.py`, `stock_move.py`, `stock_warehouse.py`, `views/repair_views.xml`. No tenant extract |
| Status | **Built and tested through the API on 15 Dec 2026** — 12 tests, all pass (one fault found and fixed before the tests it would have failed). **Not UI-verified** |
| Live | App **EMS**, new section **Repair** `6b2017357d1d8660ac2b871b`, at the foot of the menu (placement is the owner's) |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026, 00:22–00:33 app time, on the patterns of 27 |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| States | `repair.py:42-47` | New (`draft`) · Confirmed · Under Repair · Repaired (`done`) · Cancelled |
| Reference | `stock_warehouse.py:20`, `:46` | the warehouse's repair sequence, **WH/RO/** + 5 digits |
| Fields | `repair.py:33-195` | Repair Reference · Customer · Product to Repair · Product Quantity · Unit · Lot · Under Warranty · Scheduled Date (default now) · Responsible (default the user) · Priority · Tags · Operation Type · Location (the type's default source) · Parts (`move_ids`) · Repair Description (`repair_request`) · Internal Notes · Sale Order |
| Parts | `stock_move.py:7-20` | a move with Type **Add** (Location → the type's destination, i.e. used up), **Remove** (→ parts location) or **Recycle** (→ recycle location) |
| Confirm Repair | `action_validate`, `:571`; `_action_repair_confirm`, `:622` | warns if the product to repair is not in stock, then confirms and reserves the parts |
| Start Repair | `action_repair_start`, `:561` | Under Repair (confirming first if needed) |
| End Repair | `action_repair_end`, `:546`; `action_repair_done`, `:469` | only under repair — *"Repair must be under repair in order to end reparation."* — posts the parts and a move of the repaired product; Repaired |
| Cancel Repair | `action_repair_cancel`, `:451` | refuses a repaired order — *"You cannot cancel a Repair Order that's already been completed"* — cancels the parts' moves |
| Set to Draft | `action_repair_cancel_draft`, `:460` | a cancelled order back to New |
| Header | `repair_views.xml:71-79` | Confirm Repair (New) · Start Repair (Confirmed) · End Repair (Under Repair) · Check availability · Unreserve · Create Quotation · Cancel Repair · Set to Draft (Cancelled) |

## 2 · Fields

### Repair Orders — `6b20174da62994a5e39a4485` (`repair_order`)

| Field | Odoo | Type | Id | Notes |
|---|---|---|---|---|
| Repair Reference | `name` | AutoNumber **WH/RO/** + 5, title | `6b20174da62994a5e39a448f` | |
| Status | `state` | Dropdown, read-only | `…4490` | New `f95e339d-2450-4423-bd90-f1b9a9dbd6e8` (default) · Confirmed `b5c1930b-86af-4adb-94f2-578361696632` · Under Repair `628d0205-a0f2-4d25-9ef6-0592986a6046` · Repaired `325dddbf-0778-4aa2-9bb4-924dc7763f37` · Cancelled `69c46c04-6d80-4a93-afa8-3996e4eca087` |
| Customer · Product to Repair | `partner_id` · `product_id` | Relations → Contacts, Product Variants (one-way) | `…4491` · `…4493` | |
| Product Quantity · Unit | `product_qty` · `product_uom` | Number (1) · Relation → Units | `…4495` · `…4496` | Unit's form default: the product's |
| Under Warranty | `under_warranty` | Checkbox | `…4498` | |
| *Scheduled Date · Responsible · Priority | `schedule_date` · `user_id` · `priority` | Date-time (now) · Member (current user) · Normal / Urgent | `…4499` · `…449a` · `…449b` | |
| Tags | `tag_ids` | Relation → Repair Tags, several | `…449c` | |
| *Operation Type · *Location | `picking_type_id` · `location_id` | Relations → Operation Types, Locations | `…449e` · `…44a0` | Location's form default: the type's source |
| Parts Transfer | — | Relation → Transfer, one-way, read-only | `…44a2` | the transfer Confirm Repair makes |
| Repair Description · Internal Notes | `repair_request` · `internal_notes` | Text · Rich text | `…44a4` · `…44a5` | |
| **Parts** | `move_ids` | Relation → Repair Parts (reverse), table | `6b2017596833155b66a63daa` | |
| Requested action | — | Text, hidden | `…44a6` | buttons write it, workflows act on it (Purchase's pattern) |

### Repair Parts `6b201759050e3b2a11d0d64e` (hidden from the menu) · Repair Tags `6b20173a050e3b2a11d0d643`

| Worksheet | Fields |
|---|---|
| Repair Parts | *Repair Order `6b2017596833155b66a63da9` · *Type `…dab` — Add `187ccfd4-bbfb-4044-acbf-96240769069c` (default), Remove `a495aa86-3302-406c-a994-b4374a5117a6`, Recycle `271dab33-9530-4a5c-8c96-b7e116830b49` · *Product `…dac` · Description (title) `…dae` · *Demand `…daf` (1) · Unit `…db0` (the product's) · Stock Move `…db2` (one-way → Stock Moves, read-only: the move made for the part) |
| Repair Tags | *Tag Name `6b20173b6833155b66a63d9f` (unique) |

**No existing worksheet was changed**: every relation from Repair is one-way, and a part points at its stock move
rather than the move at the part (Stock Moves read unchanged after the build: still the 82 controls of 27).

## 3 · Automations — all published

| Workflow | Id | Does |
|---|---|---|
| **Repair Orders: an order made without the form gets the form's defaults** | `6b201781406cffbe8aa69535` | each only where empty: Status New, Scheduled Date now, Responsible = maker, Quantity 1, Priority Normal; and, when a product and an operation type are given, the product's Unit and the type's source as Location |
| **Repair Parts: a part made without the form gets the form's defaults** | `6b201783406cffbe8aa6954a` | Type Add, Demand 1; the product's Unit when a product is given |
| **Confirm Repair** | `6b201800406cffbe8aa698e9` + sub-process *Repair Orders Sub - Part to Stock Move* `6b201828406cffbe8aa69e3b` | New only. If it has parts of type **Add**: one transfer from its Location to Production under its Operation Type, a move per Add part (each part names its move), Waiting, then Inventory's *reserve after confirmation*. Confirmed |
| **Start Repair** | `6b20184b9f49f7a967fdfbee` | Confirmed → Under Repair |
| **End Repair** | `6b20184f9f49f7a967fdfc0d` | Under Repair only. With a parts transfer: Inventory's **Validate**, then Repaired when it is Done, otherwise a notice with Inventory's message. Without: Repaired |
| **Cancel Repair** | `6b201852406cffbe8aa6b94e` | Repaired: refused with Odoo's message. Otherwise its open transfers go through Inventory's **Cancel Transfer**; Cancelled |
| **Set to Draft** | `6b2018549f49f7a967fdfc44` | Cancelled → New, its old parts transfer forgotten |

| Button | Custom action | Its workflow | Enabled when |
|---|---|---|---|
| Confirm Repair | `6b2018a7050e3b2a11d0d667` | `6b2018a79f49f7a967fe0d8d` | New |
| Start Repair | `6b2018a77b41a95eb722c1a7` | `6b2018a737de72479dffd2f3` | Confirmed |
| End Repair | `6b2018a76833155b66a63de0` | `6b2018a7a7d279fdd1be32ad` | Under Repair |
| Cancel Repair | `6b2018a7a62994a5e39a44ea` | `6b2018a79f49f7a967fe0d94` | New, Confirmed or Under Repair |
| Set to Draft | `6b2018a7050e3b2a11d0d669` | `6b2018a7406cffbe8aa6bb45` | Cancelled |

Views: **Repair Orders** `6b2018f97b41a95eb722c1ac` (Scheduled Date · Reference · Product · Customer · Responsible ·
Tags · Status, newest first; quick filters Status, Customer, Responsible; the five buttons) and **By Status**
`6b2018f9a62994a5e39a44ed` (board); *All* last.

## 4 · Not built now

| What | Why |
|---|---|
| A Repair operation type (`repair_operation`, WH/RO/) | as Manufacturing's (27 §5): the owner's. The tests used the TEST operation type of 27 |
| Moving **Remove** and **Recycle** parts | they are recorded on the order; only Add parts move stock. Each needs its own destination location and transfer |
| The move of the repaired product itself, lots and serials | Odoo's traceability move (same location in and out) changes no stock |
| The *insufficient quantity to repair* warning | a wizard on Confirm; the order confirms without it |
| Check availability / Unreserve buttons, parts availability | Confirm Repair reserves once; a later reservation is Inventory's *Check Availability* on the parts transfer |
| Create Quotation (`sale_order_id`), invoicing of parts and warranty | Sales integration — a step of its own |

## 5 · Differences from Odoo

1. **Parts are lines of their own worksheet** that become stock moves on Confirm Repair; Odoo's parts are the moves.
2. **The parts move through one transfer** from the order's Location to Production, so that Inventory's own Validate
   posts them.
3. **End Repair needs the parts reserved** (Inventory's Validate); Odoo would post anyway.
4. **Start Repair is offered only on a confirmed order**; Odoo also confirms a new one on the way.

## 6 · Tests — 15 Dec 2026, 00:27–00:33 app time, through the API

TEST orders WH/RO/00001–00003 for the TEST stool of 27, under its TEST operation type; parts from its TEST legs and
seats. Buttons were run as their own workflows (`hap workflow trigger … -s <row>`) or by writing Requested action.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | WH/RO/00001 made with only product, operation type and description | Status New, Scheduled Date, Responsible, Quantity 1, Unit, Priority, Location WH/Stock | **Pass** |
| 2 | WH/RO/00002 made with only a description (no product, no operation type) | the same defaults, no Unit, no Location, and the run does not stop | **Pass** — the first build queried the product before anything else and would have stopped (27 › *Found*); guarded before the test |
| 3 | Three parts on 00001 with only a product (one given Type Remove) | Type Add, Demand 1, Unit Units; Remove kept | **Pass** |
| 4 | Buttons per record (server's check) | New: Confirm, Cancel · Confirmed: Start, Cancel · Under Repair: End, Cancel | **Pass** after a fix found at once: buttons made without a condition are stored *always on* (`showType` 1); re-saved with 2, conditions unchanged |
| 5 | Confirm Repair (button workflow) on 00001 | WH/TESTMO/00399, WH/Stock → Production, a leg and a seat Ready (reserved); each Add part names its move; the Remove part none; Confirmed | **Pass** |
| 6 | Start Repair (button workflow) | Under Repair | **Pass** |
| 7 | End Repair (button workflow) | 00399 Done; Repaired; legs 2 → 1, seats 6 → 5 | **Pass** |
| 8 | Cancel Repair on the repaired 00001 | refused, still Repaired | **Pass** |
| 9 | Confirm Repair on 00002 (no parts) | Confirmed, no transfer | **Pass** |
| 10 | Cancel Repair on 00002, then Set to Draft | Cancelled, then New | **Pass** |
| 11 | WH/RO/00003 with an Add leg: Confirm Repair, then Cancel Repair | WH/TESTMO/00400 reserved, then Cancelled through Inventory's Cancel Transfer; the order Cancelled | **Pass** |
| 12 | Stock Moves and Transfer after the build | unchanged | **Pass** |

**12 tests, all pass.** Browser checks for the owner: the form with its Parts table, the buttons, the *By Status* board.

### Found while building

- **A custom action made without `enableWhen` is stored with `showType` 1 (always enabled)**; conditions saved later are
  ignored until `showType` is 2. `fixbtn.py` sets both.
- **hap-cli `workflow rollback` does not empty a workflow that was never published.** A step that must not run first is
  wrapped instead: hap-cli `workflow node add --type 1 --place left` right after the trigger takes every step into the
  branch's first path (`guard.py`).
