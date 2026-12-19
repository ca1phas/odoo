# EMS whole-app browser test run — fixes and findings (19–20 Dec 2026)

The run follows the test plan artifact *EMS test plan* (`nocoly/artifacts/ems-test-plan/`; the log is `log.json`).
Every test is done in the browser. On the user's word ("when got error direct fix it, no need get approval"), errors
are fixed directly with the tool the plan's Fix rules pick, read back, and re-tested in the browser. Backups of
everything replaced are in `nocoly/build/backups/` (not committed). Times are app time (UTC+8).

## Fixed

| Id | Where (owner) | What was wrong | What it is now | Re-tested |
|---|---|---|---|---|
| F02-2 | Order Lines › *Goods line* (Casimir) | Service and delivery-charge lines counted as goods, so a delivered order stayed *Partially Delivered* | Goods only, and not a delivery charge — see `worksheets/16-orders.md` §17 | S00276 → *Fully Delivered* |
| F02-3 | Orders › Invoice Address, Delivery Address (Casimir) | The pickers showed no name column | Picker columns Name, Company, Street, City, State (`chooseshow` "1" + `chooseshowids`) — §17 | S00277 picked by name; WH/OUT/00627 carries it |
| F03-1 | Stock counts: *Record Count* › Count, *Apply* › Plan and Recheck Plan, *Inventory - count selected balances* › Plan and Recheck Plan (Teh Li Wei) | The code steps stamped `new Date().toISOString()` — UTC — so an applied count's move line was dated 8 hours early, and Last Count Date was the day before between 00:00 and 08:00 | `new Date(Date.now()+8*3600*1000)`, the form the app's other Inventory code steps use. The MyInvois steps keep UTC on purpose | Count applied 01:13 → move line 01:13, Last Count Date 2026-12-20 |
| F03-4 | Reordering Rules › *Inventory - a reordering rule's Warehouse sets its Location* `6b221398a418ccd6c0bc340a` (Teh Li Wei) | Its check compares location paths, but was handed the Location and the warehouse's View Location as relations, which reach a code step as row ids — so every chosen location was replaced by the warehouse's stock location | Two new steps, *The view location* and *The chosen location*, hand the check their Full Location Path; the code is unchanged | REO/00013 kept WH/Stock/Shelf 2; moving it to Kuala Lumpur Warehouse reset it to KLU/Stock |

hap-cli 0.9.24's `flow_node.save_node` base64-encodes a code step's `code` itself: pass plain text (BUILDING.md's
older note says to encode it). A first F03-1 save double-encoded one draft; it was re-saved before publishing.

## Left for the owners

| Id | Owner | Finding |
|---|---|---|
| F02-1 | Teh Li Wei | Stock lets two lines exist for the same product and location; a count on the hand-made duplicate never becomes applicable |
| F02-4 | Casimir | An order line made in the form takes Description only from the product's Sales Description (Product → Product Template → Sales Description), so most lines are blank and titled "Unnamed". Odoo starts the line with the product's name |
| F03-2 | owner (known) | A cancelled vendor bill leaves its purchase order *Fully Billed*: Billed Qty is stored and only grows (`worksheets/24-purchase.md`, known divergence). Create Bill is then not offered again |
| F03-3 | Teh Li Wei | Replenishment works only on a **leaf** location with a stock rule for that exact location: *Refresh Replenishment* refuses a location with children ("Refresh supports one leaf Internal Location only"), and *Order* refuses a location whose rule sits on a parent ("Order needs exactly one matching Stock Rule"). Odoo counts children and walks up to the parent's rule. So no rule in Shah Alam Warehouse (WH/Stock has Shelf 1 and 2) can be refreshed or ordered; KLU/Stock works |
| F04-1 | Teh Li Wei | A new Scrap does not fill its required Unit from the product; Odoo does |
| F05-1 | POS owner | *Open Session* (POS Configs), *Confirm Opening* and *Close & Reconcile* (Sessions) are set to show in no view, so they cannot be pressed from the worksheets; the POS System till does the same work (*Count cash & start*, *Close & reconcile*) |
| F05-2 | POS owner | The till's terminal cards do not follow the sessions: TEST QA Terminal read Closed with no session while POS/2026/00042 was In Progress, and Terminal 01 shows the closed POS/2026/00018 instead of the open POS/2026/00040 |
| F05-3 | POS owner | A POS payment method's *Is Cash Method (1=Yes, 0=No)* is a plain number defaulting to 0 that must be set by hand; until it is, a new cash method's sales count as card/bank and the drawer's expected cash is wrong. Odoo derives it from the method's type |
| F03-5 | Teh Li Wei | *Order* on a rule with no Route stops at *matching_rule_count* ("筛选条件值为空 Route") with no message. Odoo uses the product's or warehouse's route when Route is empty (`stock_orderpoint.py` `effective_route_id`) |

## A mistake made by the run, and undone

On 19 Dec at 14:55 the script searched Stock for "TEST QA Part", opened **BAL/00043** — a teammate's line for myPhone
16 at WH/Stock with lot "QA TEST-INV DRAFT-FILL 20261007 partial Lot 0", which the search also matched — and counted
and applied 20 on it (On Hand 0 → 20, value RM 71,200, move line SML/00851). Found on 20 Dec; counted back to 0 and
applied (On Hand 0, value RM 0.00). Its log keeps both counts. The row opener now requires the row to contain the
product too.
