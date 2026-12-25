# 42 · Six features not built before — round 2, 21 Dec 2026

The user, 21 Dec 2026: "以前没建的功能 全部建好它". The approved plan's D1–D6, each built through the Nocoly MCP and
hap-cli, then tested in the browser (*EMS test plan* page, flows F27–F32). Facts come from the Odoo 19.0 source under
`addons/` (the reference tenant is gone). Every workflow below is published; every id is in `build/ids.json`.

Changes to other people's workflows were backed up first (`build/backups/`, not committed) and are named here.

## D1 · Kits (a bill of materials of type Kit)

**Odoo** (`mrp/models/stock_move.py` `action_explode`, `_prepare_phantom_move_values`; `sale_mrp`
`sale_order_line._prepare_qty_delivered`, `stock_move._compute_kit_quantities`, `_get_cogs_price_unit`): a sales line
for a kit gets one move per component (line quantity ÷ bill quantity × component quantity); the line counts as
delivered in whole kits (the smallest ratio over the components, rounded down); its cost is the components' cost.

| What | Id |
|---|---|
| Stock Moves › **Kit BoM Line** (hidden text: the BoM line a component move comes from; text, as a Relation stops a code step) | `6b29267a60452c88e554ad78` |
| Teh Li Wei's *Inventory Sub - Sales line to Stock Move* — new steps *The line's product*, *Its product template*, *Its kit bill of materials*; branch *A kit?*: **Not a kit** → his own *Add Stock Move for the line*, unchanged; **A kit** → *The kit's components*, *Kits to deliver*, sub-process per component | `6afaa3c41a2680294a2ad934` |
| · new sub-process *Inventory Sub - one component of a kit line joins its delivery* (a Draft move per component, Kit BoM Line, transfer and sales line set) | `6b292704f628c04aa31569d4` |
| Teh Li Wei's *Inventory Sub - Recompute sales line delivered* — a kit branch: the kit moves done to and back from customers, code *Kits delivered*, *Set Quantity Delivered in kits* | `6afaa40718773a2581398133` |
| The perpetual cost child (41 §2) prices a kit from its components: unit = Σ(component value ÷ quantity × quantity per kit) ÷ bill quantity | `6b290c54becccd95cfeaba81` |
| *Stock Moves: a returned kit component keeps its kit line* | `6b2928a4ffa867db91e69d42` |

**Not built:** a quantity changed on a confirmed kit line. Teh Li Wei's *One line of a confirmed sales order reaches …*
(`6b10b5ef406cffbe8a9f8afa`) adds or reduces one move of the kit itself, not its components. Change a kit line by
cancelling and re-ordering until this is built.

## D2 · Repair: Remove and Recycle parts

**Odoo** (`repair/models/stock_move.py` `MAP_REPAIR_LINE_TYPE_TO_MOVE_LOCATIONS_FROM_REPAIR`): *Add* moves the part from
the repair's location to production; *Remove* from production to the removed-parts (scrap) location; *Recycle* from
production back to the recycle location.

| What | Id |
|---|---|
| Repair Orders › **Removed Parts Transfer**, **Recycled Parts Transfer** (read-only, beside Parts Transfer) | `6b292d2dee32e0febcef7332` · `6b292d2dee32e0febcef7334` |
| *Repair Orders: removed parts go to scrap when the repair ends* (Production → Scrap) | `6b292d51e4b29d3f7dd71402` |
| *Repair Orders: recycled parts go back to stock when the repair ends* (Production → the repair's Location) | `6b292d54e4b29d3f7dd7142b` |

Both run when the Status becomes Repaired: a transfer under the repair's operation type, one move per part through
Repair's own part-to-move sub-process (`6b201828406cffbe8aa69e3b`), Inventory's reservation, then Inventory's
**Validate**; the transfer is linked on the repair. Confirm Repair moves only the *Add* parts, as before.

## D3 · Preventive maintenance that repeats

**Odoo 19** (`maintenance.py`: `recurring_maintenance`, `repeat_interval`, `repeat_unit`, `repeat_type`,
`repeat_until`; `write()`): a recurrent preventive request, once in a done stage, is copied with the next scheduled
date, unless it repeats until a date that the next one passes. Odoo 19 keeps this on the request.

| What | Id |
|---|---|
| Maintenance Requests › **Recurrent**, **Repeat Every**, **Repeat Unit** (Days, Weeks, Months, Years), **Until** (Forever, Until), **End Date**; four rules (shown on preventive requests; repeat fields when recurrent; End Date when Until; interval not below 1) | `build/ids.json` › *Maintenance Requests: …* |
| *Maintenance Requests: a recurrent preventive request, once done, plans the next one* | `6b291f69e4b29d3f7dd68b97` |

## D4 · Project stages and milestones

**Odoo 19** (`project_project_stage.py`, `project_milestone.py`; `project.project.stage_id`, `allow_milestones`;
`project.task.milestone_id`, domain: the task's project).

| What | Id |
|---|---|
| Worksheets **Project Stages** (Odoo's four: To Do, In Progress, Done, Cancelled) · **Milestones** (Project two-way) | `6b29200460452c88e554abe5` · `6b29200d60452c88e554abf3` |
| Projects › Stage, Use Milestones; Tasks › Milestone (picker limited to the task's project; shown only when the project uses milestones) | `build/ids.json` |
| *Milestones: Reached sets the Reached Date* (ticked → today; unticked → cleared) | `6b2920e3f628c04aa31520a7` |
| Views *Projects by Stage*, *Stages*, *Milestones* | `6b29210a4c38d63d3e7e442c` · `6b29210bee32e0febcef7118` · `6b29210e4c38d63d3e7e442e` |

## D5 · Work orders and making part of an order (backorders)

**Odoo 19** (`mrp_workorder.py` `button_start`, `button_pending`, `button_finish`, `_get_duration_expected`;
`mrp_production.py` `button_mark_done`, `_split_productions`, `_action_cancel`): a confirmed order gets one work order per
operation of its bill (expected minutes = setup + cleanup + units × minutes a unit × 100 ÷ efficiency); a worker starts,
pauses and finishes it, and the time is counted; marking the order done finishes its open work orders; making less than
the quantity splits the order: this one is done for what was made, a backorder is made and confirmed for the rest;
cancelling the order cancels its open work orders.

| What | Id |
|---|---|
| Worksheet **Work Orders** (Work Order, Status — Waiting Another Operation, Waiting Components, Ready, In Progress, Finished, Cancelled — Manufacturing Order, Work Center, Operation, Sequence, Quantity, Expected Duration, Real Duration, Working Since, Start, End) | `6b29326260452c88e554ae56` |
| Manufacturing Orders › **Work Orders** (table), **Backorder of** (read-only); Quantity Producing typed by the worker | `6b29326260452c88e554ae64` · `6b29327b3c113f17705e9547` |
| *Manufacturing Orders: confirmed, its operations become work orders* + sub *… An operation becomes a work order* | `6b2932a6e4b29d3f7dd78375` · `6b2932c8e4b29d3f7dd784a4` |
| Work Orders buttons **Start** · **Pause** · **Done** (their workflows) | `6b29330affa867db91e7097c` · `6b293313ffa867db91e709ab` · `6b29332bffa867db91e70a12` |
| Manufacturing Orders button **Produce** (writes Requested action = Produce) | `6b293337fde3866cd8c56537` |
| *Manufacturing Orders: Produce makes the quantity producing; the rest becomes a backorder* | `6b2939bee4b29d3f7dd88f2f` |
| · its sub *Manufacturing Orders Sub - A component move keeps the share made now* | `6b293a0fe4b29d3f7dd890fc` |
| *Manufacturing Orders: done or cancelled, its work orders close* | `6b293a7cfde3866cd8c60137` |
| A closed, unused copy of the sub-process left by a refused MCP batch, renamed *ZZ obsolete – … (failed MCP batch 21 Dec)* — not deleted | `6b2939e9f628c04aa3173968` |

**Found while testing (F32):** the partial productions WH/MO/00011 (21 Dec 23:15) and WH/MO/00013 (22 Dec 00:16), 6 of
10 each, consumed all 20 parts: the share made (0.6) went to the component sub-process as a number parameter, and the run
wrote the demand back unchanged — first with the parameter at no decimals, then again at six. The sub-process no longer
takes a parameter: it reads its order (the move's Production Order for components) and writes demand × Quantity Producing
÷ Quantity To Produce, and the Produce workflow now sets the order's quantity only after the sub-process (republished
22 Dec 00:20). Each time the 8 parts the order did not use were found by a stock count and its backorder was made in
full; the partial production was then run again on a new order (F32 retests).

**Also found (F32 retest):** the backorder had 3 of its 8 parts reserved when it was made; after the count its *Check
availability* reserved nothing more. The order's Check Availability (Phase 5–6, `27-manufacturing.md` §3) took the
components transfer only when Waiting, and a partly reserved transfer reads Ready. It now takes a Waiting or Ready transfer
and runs Inventory's own Check Availability (release, reserve again), as Odoo's `action_assign` reserves what is missing.

**Produce**, when Quantity Producing is above 0 and below the quantity to produce: a Draft backorder with the rest
(same product, bill, unit, operation type, locations, responsible, source, deadline; Backorder of = this order); the
finished product's move and the order take the quantity producing; each open component move keeps the share made
(demand × producing ÷ quantity); the backorder is confirmed (its transfers, reservation and work orders, through the
existing Confirm workflow); this order's components transfer goes through Inventory's own **Unreserve** and
**reserve after confirmation** for the smaller demand; then the existing **Produce All** runs. Anything else goes
straight to Produce All. **Done or cancelled:** the order's open work orders go through the Work Orders' own **Done**
(the time running is added; those never started get Start now), or are set Cancelled.

## D6 · Analytic distribution on invoice lines

**Odoo 19** (`account_move_line.analytic_distribution`; `_prepare_analytic_distribution_line`: amount = −balance ×
percentage ÷ 100, category from the document; `_compute_name`): posting writes an analytic line per account and
percentage; reset to draft takes them away.

| What | Id |
|---|---|
| Worksheet **Analytic Distributions** (Distribution, Invoice Line, Analytic Account, Percentage, Invoice) | `6b292ebeee32e0febcef7356` |
| Invoices › **Analytic Distribution** table (in the Invoice Lines tab; the line picker lists only the invoice's product lines) | `6b2930ad4c38d63d3e7e45e6` |
| Analytic Lines › **Invoice**, **Invoice Line** (read-only) | `6b292eecee32e0febcef7368` · `6b292eecee32e0febcef736a` |
| *Invoicing - A posted invoice writes its analytic lines* + subs *An invoice line writes its analytic lines*, *One analytic distribution becomes an analytic line* | `6b292f35e4b29d3f7dd7308a` · `6b292f8bf628c04aa3162f40` · `6b292f8bf628c04aa3162fb0` |
| *Invoicing - An invoice set back to draft drops its analytic lines* | `6b292ff3e4b29d3f7dd76172` |
| *Invoice Lines: a product line is named after its product* (a product line with no label takes the product's name) | `6b293802f628c04aa3172422` |

Casimir's *Confirm one document* starts only the workflows on its trigger list (its config `triggerType` 1); *A posted
invoice writes its analytic lines* was added to it, as the perpetual cost workflow was (41 §2).

**Found while testing (F31):** a typed bill line has no Label, and the Label is the lines' title, so the distribution's
line picker showed 未命名. Odoo names a product line after its product (`_compute_name`); the new workflow does that
when the line has no label, and leaves a label another flow wrote (an order's description) alone.

## Where this differs from Odoo (also in `DECISIONS.md`)

| Odoo 19 | Here | Why |
|---|---|---|
| A backorder is named after its order (WH/MO/00011-002) | The next number, with *Backorder of* | The reference is an auto-number |
| `_split_productions` also splits the work orders' quantity | The done order keeps its work orders as they were; the backorder gets new ones for the rest | The time worked stays with the order it was worked on |
| Cancelling a work order counts the running time first | Cancelled; the running time is not added | Rare: an order cancelled while someone works on it |
| An analytic line's Ref. is the document's reference | The document's number | Finds the document from the analytic line |
| The label is recomputed whenever the product changes | Filled only when empty | Keeps labels written by orders, expenses and POS |
| A changed kit line quantity re-explodes the components | Not handled | See D1 |

## Tests (browser; *EMS test plan* page)

| Flow | Log | Result |
|---|---|---|
| F27 D3: a daily preventive check on TEST QA Laptop: Recurrent shown only for preventive; Repeat Every 0 refused; Repaired → the next request 2026-12-22 09:00; Until 2026-12-22 → no request after it | p109 | Pass (three first-run failures were the script's: the list shows the Request Date) |
| F28 D4: Odoo's four stages; TEST QA Website Revamp moved to In Progress; milestones TEST QA Beta release (deadline 2026-12-31) and TEST QA Rollout done; a task's Milestone picker offers only its project's; hidden when the project does not use milestones; Reached sets and clears the Reached Date | p110 | Pass after three fixes (worksheet map, a Reached quick filter that hid milestones, the clear step on the wrong path) |
| F29 D1: TEST QA Bolt Kit (2 TEST QA Part + 1 TEST QA Avco Bolt); S00292 for 2 → WH/OUT/00677 with component moves only, Validate → Done; Avco Bolt 15 → 13; line Delivered 2.00; INV/2026/00021; cost entry STJ/2026/00004 (70.00); a plain sale S00293 still makes its own move | p111 | Pass |
| F30 D2: WH/RO/00008 — Add TEST QA Widget, Remove TEST QA Kit, Recycle TEST QA FIFO Bolt; Confirm moves only the Add (WH/REP/00678); End Repair → WH/REP/00679 Production → Scrap and WH/REP/00680 Production → WH/Stock, all Done; WH/Stock: Widget 18 → 17, Kit unchanged, FIFO Bolt 3 → 4 | p112 | Pass (the stock check first matched WH/Stock/Shelf 1; rechecked) |
| F31 D6: BILL/2026/00020 (TEST QA Hotel 300.00 + 8% = 324.00), the line named TEST QA Hotel, 60 % TEST QA Website Revamp / 40 % TEST QA Project - laptop rollout → posted: −180.00 and −120.00, Vendor Bill, account 660600; reset to draft → gone; posted again → back, once | p113 | **Pass** after the label fix (the first bill, 270.00, stays a draft: its line had no label); the posted check first read the Bills list, which shows no Status — rechecked on the bill |
| F32 D5: TEST QA Kit × 10 → work order 250 min; Start, Pause, Start, Done; Quantity Producing 6 › Produce → done for 6, backorder for 4 with its own work order; backorder Produce All → its work order closes; Kit +10, Part −20 | p114 | **Pass on WH/MO/00015 → backorder WH/MO/00016** after the two fixes above (WH/MO/00011 and WH/MO/00013 each consumed all 20 parts; the unused 8 were counted back and their backorders WH/MO/00012 and WH/MO/00014 made in full) |
