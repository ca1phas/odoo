# 27 · Manufacturing — requirements, build and tests

| | |
|---|---|
| Odoo models | `mrp.workcenter` · `mrp.bom` + `mrp.bom.line` · `mrp.routing.workcenter` (Operations) · `mrp.production` (+ `stock.move.raw_material_production_id` / `production_id`) |
| Odoo menus | Manufacturing › Operations › **Manufacturing Orders** · Products › **Bills of Materials** · Configuration › **Work Centers**, **Operations** |
| Reference | **[19.0]** the source only: `addons/mrp/models/mrp_production.py`, `mrp_bom.py`, `mrp_workcenter.py`, `mrp_routing.py`, `stock_move.py`, `stock_warehouse.py`; `addons/mrp/views/mrp_production_views.xml`, `mrp_bom_views.xml`. The tenant never had Manufacturing and is gone: **no tenant extract** |
| Status | **Built and tested through the API on 14–15 Dec 2026** — 19 tests: 15 pass, 4 failed and were fixed, then passed. **Not UI-verified**: no browser was used |
| Live | App **EMS** `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, new section **Manufacturing** `6b200b58c315743199b3efce`, at the foot of the menu (placement is the owner's) |
| Built by | Claude, through the Nocoly MCP and hap-cli 0.9.24, 14 Dec 2026 23:26 – 15 Dec 00:20 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| States | `mrp_production.py:177` | Draft · Confirmed · In Progress · To Close · Done · Cancelled, computed by `_compute_state` (`:572`): Done when every component and finished move is done or cancelled |
| Reference | `stock_warehouse.py:217` | the warehouse's manufacturing sequence, **WH/MO/** + 5 digits |
| `action_confirm` | `:1624` | Draft only. Makes one **component move** per bill line — from the *Components Location* to the product's production location, quantity = line quantity × (quantity to produce ÷ bill quantity) (`_get_moves_raw_values`, `:1338`; `_get_move_raw_values`, `:1359`) — and one **finished move** from the production location to the *Finished Products Location* (`_get_move_finished_values`, `:1273`), then reserves the components |
| Check availability | `action_assign`, `:1704` | reserves the components again; *MO Readiness* (`reservation_state`) Waiting / Ready / Waiting Another Operation |
| Produce All | `button_mark_done`, `:2230` | sets the quantities, posts the component and finished moves (`_post_inventory`) and closes the order. Odoo posts even when the components are not reserved (the stock may go negative) |
| Cancel | `action_cancel`, `:1843` | refuses a done order — *"You cannot cancel a manufacturing order that is already done."* — otherwise cancels the moves that are not done |
| Form header | `mrp_production_views.xml:189-205` | Produce / Produce All, Confirm (draft), Plan / Unplan (work orders), Check availability, Unreserve, Cancel (*"Are you sure you want to cancel this manufacturing order?"*) |
| List | `:53-75` | Reference · Start · Product · Source · Quantity · Unit · Component Status · State |
| Bill of materials | `mrp_bom.py` | Product (template, required), Product Variant, Reference, BoM Type (*Manufacture this product* / *Kit*), Quantity (default 1), Unit, Components (`bom_line_ids`), Operations, Sequence, Active. A line: Component, Quantity (1), Unit, Consumed in Operation, Sequence |
| Work center | `mrp_workcenter.py` | Work Center, Code, Time Efficiency (100), Cost per hour, Setup / Cleanup Time, OEE Target (90), Active, Description |
| Operation | `mrp_routing.py` | Operation, Work Center, Bill of Material, Sequence (100), Duration Computation (*Fixed* / *Computed*), Manual Duration (60 minutes), Description |

## 2 · Fields

`*` required. Ids are in `build/ids.json` under `Work Centers: …`, `Bills of Materials: …`, `Operations: …`, `BoM Lines: …`,
`Manufacturing Orders: …`.

### Manufacturing Orders — `6b200bba6833155b66a63a2e` (`mrp_production`)

| Field | Odoo | Type | Id | Notes |
|---|---|---|---|---|
| Reference | `name` | AutoNumber **WH/MO/** + 5, title | `6b200bba6833155b66a63a38` | given at creation (Odoo: at creation too) |
| State | `state` | Dropdown, read-only | `…3a39` | Draft `4dfdd124-39de-4fa5-b94b-d7c1090db781` (default) · Confirmed `49a2402f-930c-4ab4-a601-ac0ef8e7f391` · In Progress `e37d206a-8067-4e05-aea2-f2264991d63f` · To Close `f5c44376-f38b-4c06-8fb2-f23ed47886a8` · Done `88d53add-4d58-458a-b11c-30c5a820eabe` · Cancelled `2d33afcf-bb8a-4240-833d-b82078924793` |
| *Product | `product_id` | Relation → Product Variants, one-way | `…3a3a` | |
| Bill of Material | `bom_id` | Relation → Bills of Materials, one-way | `…3a3c` | filled from the product (§3) |
| *Quantity To Produce · *Unit | `product_qty` · `product_uom_id` | Number (1) · Relation → Units | `…3a3e` · `…3a3f` | Unit's form default: the product's |
| Quantity Producing | `qty_producing` | Number, read-only | `…3a41` | written by Produce All |
| *Start · End · Deadline | `date_start` · `date_finished` · `date_deadline` | Date-time | `…3a42` · `…3a43` · `…3a44` | Start defaults to now; End written by Produce All |
| Responsible · Source | `user_id` · `origin` | Member · Text | `…3a45` · `…3a46` | |
| *Operation Type | `picking_type_id` | Relation → Operation Types, one-way | `…3a47` | what the two transfers are made under (§6) |
| *Components Location · *Finished Products Location | `location_src_id` · `location_dest_id` | Relations → Locations | `…3a49` · `…3a4b` | form defaults: the operation type's source and destination |
| MO Readiness | `reservation_state` | Dropdown, read-only | `…3a4d` | Waiting `128ee7f7-8e5f-4f9f-88c7-b0f92ac36677` · Ready `53a6fc7b-bfc5-4f3f-9c14-4a43ba56a336` · Waiting Another Operation `66123189-2819-4720-b89b-6b4615cc6ce1` |
| Components Transfer · Finished Products Transfer | — | Relations → Transfer, one-way, read-only | `…3a4e` · `…3a50` | the two transfers Confirm makes |
| Production Location | `production_location_id` | Relation → Locations, read-only | `…3a52` | the location of type Production |
| Components · Finished Products | `move_raw_ids` · `move_finished_ids` | Relations → Stock Moves (the reverses of the two appends below), read-only tables | `6b200bc17b41a95eb722be59` · `…be5b` | |
| Requested action | — | Text, hidden | `…3a54` | a button writes it, a workflow acts on it and clears it (Purchase's pattern) |

### Bills of Materials `6b200b77050e3b2a11d0d347` · BoM Lines `6b200b8a6833155b66a63a1a` · Operations `6b200b816833155b66a63a10` · Work Centers `6b200b62050e3b2a11d0d33c`

| Worksheet | Fields (`*` required) |
|---|---|
| Bills of Materials | *Product (→ Products) · Product Variant (→ Variants) · Bill of Materials (title: the product's name) · Reference · *BoM Type — Manufacture this product (default), Kit · *Quantity (1) · *Unit (form default the product's) · Sequence · Active · **Components** (table of BoM Lines) · **Operations** (table) |
| BoM Lines (hidden from the menu) | *Component (→ Variants) · Description (title) · *Quantity (1) · *Unit (form default the component's) · Sequence (1) · *Bill of Materials · Consumed in Operation (→ Operations) |
| Operations | *Operation · *Bill of Materials · *Work Center · Sequence (100) · Duration Computation — Fixed (default), Computed · Manual Duration (60) · Active · Description |
| Work Centers | *Work Center · Code · Time Efficiency (100) · Cost per hour · Setup Time · Cleanup Time · OEE Target (90) · Active · Description · Operations (reverse) |

### Appended to Stock Moves (the one existing worksheet changed)

| Control | Odoo | Id | |
|---|---|---|---|
| **Production Order for components** | `raw_material_production_id` | `6b200bc17b41a95eb722be58` | Relation → Manufacturing Orders, single, two-way, read-only, at the foot of the form |
| **Production Order for finished products** | `production_id` | `6b200bc17b41a95eb722be5a` | the same |

**Proof:** Stock Moves read before and after, id by id with `common.control_signature`: 80 → 82 controls, the only new
ones these two, nothing else changed. Transfer, Locations, Operation Types, Units, Product Variants and Products
unchanged — Transfer's *Operations* relation lists Stock Moves' controls in its snapshot, which then named the two new
ones; with them left out of the snapshot it compares equal (the server describing the target, as in 25 §3.1).

## 3 · Automations — all published

| Workflow | Id | Trigger | Does |
|---|---|---|---|
| **An order made without the form gets the form's defaults** | `6b200c237550ca82e61f0815` (v2) | an order made | each only where empty: State Draft, Start now, Responsible = its maker, Quantity 1; and, when both a product and an operation type are given, the product's Unit and the type's two locations. v2 (15 Dec, during Repair) put the product and operation-type lookups behind that check: a lookup on an empty relation stops the run (§7 › *Found*) |
| **A product picked fills the bill of materials** | `6b200c3e7550ca82e61f0a0a` (v2) | Product set while Bill of Material is empty | the product's first active bill of materials by Sequence |
| **BoM Lines: a component made without the form gets the form's defaults** | `6b200c9e7550ca82e61f1347` | a line made | the component's Unit, Quantity 1, Sequence 1, each only where empty |
| **Confirm** | `6b200cd37550ca82e61f1579` (v3) + sub-process *Manufacturing Orders Sub - Component to Stock Move* `6b200d0d7550ca82e61f17a7` | Requested action = Confirm | Draft only. Finds the location of type Production; makes the **finished products transfer** (Production → Finished Products Location, under the order's Operation Type) with one move of the product, both **Ready**; if the order has a bill with components, makes the **components transfer** (Components Location → Production) with a move per component at line quantity × (quantity to produce ÷ bill quantity), linked to the order, sets them **Waiting** and calls Inventory's own sub-process *Inventory - reserve after confirmation* `6ac628f6f43c1c6efbfc45cd`; State Confirmed, MO Readiness Ready or Waiting from the transfer's status |
| **Check Availability** | `6b200ec97550ca82e61f3ed6` (v2) | Requested action = Check Availability | a confirmed order whose components transfer is Waiting, Waiting Another Operation or Ready (a transfer with part of its components reserved reads Ready): runs Inventory's own **Check Availability** (the transfer button's workflow `6ac5afa8f43c1c6efbf32dea`: release, reserve again), then sets MO Readiness. v1 took only a Waiting transfer and called *reserve after confirmation*, so a partly reserved order never got the rest (found 21 Dec, round 2 F32) |
| **Produce All** | `6b200e7b7550ca82e61f3b4e` (v2) | Requested action = Produce All | Confirmed / In Progress / To Close only. Calls Inventory's **Validate** button workflow `6ac5a9a7a7d67805999c1b2e` on the components transfer, then on the finished products transfer; when both are Done: State Done, End now, Quantity Producing = Quantity To Produce. If a transfer is not done, the person who asked gets a notice with Inventory's own message |
| **Cancel** | `6b200ecc7550ca82e61f3efd` (v2) | Requested action = Cancel | a Done order: notice *"WH/MO/… was not cancelled: you cannot cancel a manufacturing order that is already done."* Otherwise every transfer of the order that is not done or cancelled goes through Inventory's **Cancel Transfer** button workflow `6ac5b022acc2cad9b0352570`; State Cancelled |

**Inventory's workflows are called, not changed** (the brief: Teh Li Wei's are his). A sub-process step pointing at
an existing workflow is saved with hap-cli (`workflow node save --type 16`, `subProcessId`), the way his own POS
sub-process *A till delivery or return is validated at once* calls Validate.

### Buttons and rule

| Button | Custom action | Its workflow writes | Enabled when |
|---|---|---|---|
| Confirm | `6b2012bc6833155b66a63bfb` | `6b2012bc406cffbe8aa6717d` → "Confirm" | State Draft |
| Check availability | `6b2012bce65be97d248386a7` | `6b2012bc37de72479dffa55d` → "Check Availability" | State Confirmed, In Progress or To Close |
| Produce All | `6b2012bc050e3b2a11d0d503` | `6b2012bc37de72479dffa564` → "Produce All" | the same |
| Cancel | `6b2012bc050e3b2a11d0d505` | `6b2012bc406cffbe8aa67184` → "Cancel" | State Draft, Confirmed, In Progress or To Close; asks *"Are you sure you want to cancel this manufacturing order?"* |

They show on the two order views below. **Rule** *An order is fixed once confirmed* `6b201604a62994a5e39a4466`: once
State is not Draft, Product, Bill of Material, Quantity To Produce, Unit, Start, Operation Type and both locations are
read-only (Odoo: `readonly="state != 'draft'"`).

## 4 · Views

| Worksheet | View (first listed opens first) | Id | Filter | Shows |
|---|---|---|---|---|
| Manufacturing Orders | **Manufacturing Orders** | `6b201308a62994a5e39a434e` | — | Reference · Start · Product · Source · Quantity To Produce · Unit · MO Readiness · State, newest Start first; quick filters State, Product, Responsible; the four buttons |
| | **By State** | `6b2013086833155b66a63c46` | — | board by State; the four buttons |
| Bills of Materials | **Bills of Materials** · **Archived** | `6b20130ca62994a5e39a435b` · `6b20130c6833155b66a63c48` | Active / not | Product · Variant · Reference · BoM Type · Quantity · Unit |
| Work Centers | **Work Centers** · **Archived** | `6b20130ea62994a5e39a4360` · `6b20130e7b41a95eb722c038` | Active / not | Work Center · Code · Cost per hour · Time Efficiency · OEE Target |
| Operations | **Operations** | `6b2013116833155b66a63c6c` | Active | Operation · Bill of Materials · Work Center · Manual Duration · Sequence |

Each worksheet keeps its *All* view, now last.

## 5 · Not built now

| What | Why |
|---|---|
| **A Manufacturing operation type** (`mrp_operation`, Shah Alam *WH/MO/*) | Operation Types' *Type of Operation* offers no Manufacturing kind, and a new operation type record is non-TEST data — **the owner's** (close-out). Until then an order needs an operation type picked by hand; the tests used a TEST one |
| Work Orders (`mrp.workorder`), Plan / Unplan, Start / Pause / Done on a work center, OEE, productivity | The brief's core is bills, orders, work centers and operations; work orders are the next step and need their own timing screens |
| Produce (part of the quantity), backorders, *Quantity Producing* typed by hand | one Produce All per order, as Odoo's default flow |
| Unreserve, Scrap, Unbuild, By-products, Lots and serial numbers on the product made | not in the core |
| **Kit** bills exploding into their components on sales and deliveries | Kit is offered as a BoM Type but has no effect yet |
| Flexible consumption, Manufacturing Readiness, lead times, replenishment (the Manufacture route) | not in the core |
| The finished product valued at its components' cost (`mrp_account`), analytic costs of work centers | valuation is Invoicing's (Casimir's) workflows; the TEST products cost 0 |

## 6 · Differences from Odoo

1. **An order's stock moves sit in two transfers** — components out, finished product in — under the order's
   Operation Type, so that Inventory's own Validate posts them. Odoo's order moves belong to no transfer.
2. **Produce All needs the components reserved**: Inventory's Validate refuses a line with nothing reserved or picked
   and says so; Odoo would post anyway and let the stock go negative.
3. **State is written by the workflows, not computed**; In Progress and To Close are never reached (no work orders, no
   partial production).
4. **No unit conversion** between the order's unit and the bill's: a component's demand is line quantity × (quantity
   to produce ÷ bill quantity).
5. **The bill is the product's first active bill by Sequence**; a bill limited to one variant is not preferred (the app
   has one variant per product).
6. **A refusal is a notice** to the person who asked (Workflow inbox), not a dialog.

## 7 · Tests — 14 Dec 2026 23:37 to 15 Dec 00:15 app time, through the API

TEST data: products *TEST MRP 27 - stool / leg / seat* (Goods, cost 0, kept in stock), a TEST operation type *TEST MRP
27 - Shah Alam: Manufacturing* (Internal Transfer kind, WH/Stock → WH/Stock, prefix WH/TESTMO/), a TEST work center,
operation and bill (*TEST-BOM-STOOL*: 4 legs + 1 seat → 1 stool), six orders WH/MO/00001–00006, and TEST purchase
order **P00007** whose receipt WH/IN/00392 brought in 10 legs and 3 seats. A button press was replaced by writing
*Requested action* (or by running the button's own workflow, test 16); results read with `record get` and the run
history.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | WH/MO/00001 made with only Product, Operation Type, Quantity 2 and Source | State Draft, Start, Responsible, Unit, both locations | **Pass** |
| 2 | Its bill of materials | the stool's | **Pass** |
| 3 | Confirm v1 | two transfers and their moves | **Fail, fixed** — stopped at the finished move with *"他表字段配置异常 null"*: its Description was written from the Product relation. Now from the variant's Display Name (v2). Left behind: TEST transfer WH/TESTMO/00389, cancelled by hand, and a TEST debug move made by hand to find the cause |
| 4 | Confirm v2 on WH/MO/00001 | finished WH/TESTMO/00390 Ready, 2 stools, Production → WH/Stock; components WH/TESTMO/00391 Waiting, 8 legs + 2 seats, WH/Stock → Production; MO Readiness Waiting (no stock) | **Pass** |
| 5 | Produce All with no component stock | refused; notice with Inventory's message; still Confirmed | **Pass** — *"[Availability] Nothing is reserved or picked on this transfer…"* |
| 6 | P00007 confirmed; its receipt validated through the Validate button (`record run-action`) | 10 legs, 3 seats in WH/Stock | **Pass** — 2 minutes to post |
| 7 | Check availability | components reserved, WH/TESTMO/00391 Ready, MO Readiness Ready | **Pass** |
| 8 | Produce All | both transfers Done; Done, Quantity Producing 2, End; legs 10 → 2, seats 3 → 1, stools 0 → 2 | **Pass** — no journal item booked (Journal Items still 192) |
| 9 | Cancel on the done WH/MO/00001 | refused with Odoo's message | **Pass** |
| 10 | The bill picked for a seat (no bill of its own), WH/MO/00003 | none | **Fail, fixed** — it got the stool's bill: a query comparing a relation with another record's relation field matches anything. Rewritten to compare with the product template record's id (v2); WH/MO/00004 (seat) then got none and WH/MO/00005 (stool) the stool's — **Pass** |
| 11 | Cancel on the confirmed WH/MO/00002 (short of legs) and WH/MO/00003 | Cancelled; their four transfers and six moves Cancelled through Inventory's Cancel Transfer | **Pass** |
| 12 | Cancel on the draft WH/MO/00005 | Cancelled, no transfer | **Pass** |
| 13 | Confirm WH/MO/00004 (3 seats, no bill) | only a finished transfer, WH/TESTMO/00397, Ready; MO Readiness Ready | **Pass** |
| 14 | Produce All on WH/MO/00004 | the finished transfer Done, the order Done | **Fail, fixed** — v1 stopped at *"筛选条件值为空 记录ID"*: a query on the empty Components Transfer aborts the run. A branch *Has it a components transfer?* now goes round it (v2) — **Pass**, seats 1 → 4 |
| 15 | Buttons, per record (the server's own check) | Draft: Confirm, Cancel · Confirmed: Check availability, Produce All, Cancel · Done, Cancelled: none | **Fail, fixed** — every button read *off*: the MCP stored each condition as filter type 51 with several values. Re-saved in Purchase's proven form (type 2, one value per condition, joined by OR), every other key compared equal — **Pass** |
| 16 | WH/MO/00006 (2 seats): the Confirm, then the Produce All button workflow run on the record (`workflow trigger`) | each writes Requested action; Confirmed, then Done | **Pass** — `record run-action` cannot press a button shown only in some views |
| 17 | A bill line made with only Component and Bill | Unit Units, Quantity 1, Sequence 1 | **Pass** |
| 18 | The rule, through hap-cli's form check: Quantity To Produce on the done WH/MO/00001 | refused, nothing stored | **Pass** |
| 19 | Stock Moves and the six related worksheets after the build | only the two appends | **Pass** (§2) |

**19 tests: 15 pass first time; 4 failed and were fixed, then passed.** Browser checks for the owner: the order form
(Components and Finished Products tables), the buttons and their confirmation, the *By State* board, the notices in
the Workflow inbox.

### Found while building

- **A workflow can run Inventory's Validate, reservation and Cancel Transfer without editing them**: add a type-16 step
  with hap-cli `workflow node add`, then `workflow node save … --type 16` with `subProcessId` = the existing workflow
  and `selectNodeId` = the step that holds the transfer(s). Validate called this way finished in seconds; pressed
  through `record run-action` it took two minutes.
- **A text field written from a relation in a template stops the run** with *"他表字段配置异常 null"*; take the text
  from a text or formula field of a fetched record instead.
- **Compare a relation with a record's `rowid`, never with another record's relation field**: the latter matches every
  record. `rowid` = a relation field (Purchase B's form) and relation = a node's `rowid` both work.
- **A query whose only condition names an empty relation aborts the run** (*"筛选条件值为空"*), whatever `ifEmpty`
  says. Branch on the relation being empty first.
- **A branch added through the MCP in the middle of a path keeps the steps after it below the branch**; hap-cli
  `workflow node add --type 1 --place left` moves them into the first path. An unpublished draft is thrown away with
  `workflow rollback`.
- **`workflow node save-action` replaces the whole field list** with the fields it is given: send every field.
- **The MCP's `create_custom_actions` stores an "in" condition as filter type 51**, which the server's per-record check
  reads as never true; re-save with type 2, one value per condition, OR.
- **Condition codes differ by place**: in a workflow, "relation is not empty" is 31 and "empty" 32; 8 is a rule's code.
