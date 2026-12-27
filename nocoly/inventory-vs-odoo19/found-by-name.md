# Where EMS finds a record by its name

[Back to the overview](README.md). Read on 27 and 28 Dec 2026. Li Wei's rule of 27 Dec: records are linked by record, as in Odoo; names stay free to be changed, and no id stands in a workflow. The places of a warehouse (*Stock*, *Input*, *Quality Control*, *Packing Zone*,
*Output*) follow it since 27 Dec.

**How it was searched:** the 23,519 steps of the 1,323 workflows that are switched on (the other 50 are old ones and tests) with their 13,254 conditions, 905 of them with a fixed text or a fixed record; every code step; 800 rules, 338 buttons, all views, the filters and defaults of all fields, 620 charts, the scan screen
and the *Operation Deck*. Names that are built from other fields (for example "warehouse name + ': Pick'") were searched for as well.

## Inventory's own

| | Where | What it looks for | What happens after a new name | Odoo | Proposal |
|---|---|---|---|---|---|
| 1 | *Inventory Sub - one resupply route* | The transit places by *Inter-warehouse transit* and *Inter-company transit*; the operation types of the supplying warehouse by an end of ": Pick" and ": Pack" | A new resupply route gets no transit place or no picking step | The transit place is kept on the company, the types on the warehouse | Decided: part 3A. The types have a *System Key*; for the transit places a link that is kept once, as Odoo keeps it on the company |
| 2 | *Inventory - Archive one warehouse*, *Inventory - Unarchive one warehouse* | The warehouse's own routes: they begin with "name of the warehouse: " | A renamed route is not archived and not brought back | The routes of the warehouse that belong to no other one | Part 3A, by *System Route Key* and the link to the warehouse |
| 3 | *Inventory - Resupply From creates the resupply routes* | Resupply routes: the name contains ": Supply Product from " | A renamed resupply route stays on when the supplier is taken off | By the two warehouses on the route | Part 3A, by *System Route Key* |
| 4 | *Inventory Sub - operations that are replenished on order* (two steps) | The routes of the product category: the text contains "Replenish on Order (MTO)" | After a new name of the route, or its translation, categories no longer order on demand | By record | Part 3A, by the key `mto`, as for the product's routes |
| 5 | *Sales - a line bought for dropship* | The routes of line, product and category: the name contains "dropship" | A renamed *Dropship* is not recognised; another route with that word in its name is | By record | Part 3A, by a key on the route (decision 2) |
| 6 | *Inventory Sub - push one done move* | The shelf at the next place, by its full path | Right as long as the path is right; two places with the same name below the same one count as one | By record | Part 3A |
| 7 | *Inventory Reordering: Order* | The unit to buy in, by its name | With two units of the same name it can take the wrong one | By record | Part 3A |
| 8 | Nine workflows and one default: what lies "below this place" (archive and unarchive of places and warehouses, putaway, new paths after a rename, two workflows of the reordering rules, *Source Location* of a scrap) | The path begins with the path of the place | Right as long as the path is right | The path is made of ids (`parent_path`) | Part 3A for the paths themselves (decided: a new name through the API must reach the places below). The search by path can stay after that |
| 9 | Three workflows: *Inventory Sub - ledger rows for one posted line*, *Inventory Sub - suggest what is missing at a replenishment location*, *Inventory - a scrap with Should Replenish orders the scrapped quantity* | The warehouse of a place, by the short name at the beginning of the path | Right: the short name can be used only once, and the paths follow it | By record | Can stay; better with the change of 8 |

Part 3A changes 1 to 7 and the paths in 8. Every change is tried in the app "test" first.

## In other modules

Inventory changes nothing there. Requests stand in [`../CLAIMS.md`](../CLAIMS.md).

| Where | What it looks for | Whose |
|---|---|---|
| *Repair Orders: removed parts go to scrap when the repair ends*, step *The scrap location*; *Unbuild Orders* › *Usual Place (Service)* | The place by its name | hong (Travis), asked on 27 Dec |
| *Purchase Orders*, rule *Dropship Address goes with a dropship* | *Deliver To Path* contains "Customers" | hong (Travis) |
| *Stock availability: one line* (Sales) | The unit by its name | Casimir |
| *Plan an interview* (Recruitment) | The activity type "Meeting" | hong (Travis) |
| Leads: buttons, workflows and conditions | The stage by its name | Li Wei (CRM), not part of Inventory |
| Invoicing | Accounts by code, the journal prefix TAX, payment methods by code, country MY, currency MYR | Casimir. Codes are meant to be fixed; the currency belongs to *RM* in [`new-company.md`](new-company.md#what-is-still-fixed) |
| Time Off | A department by its name | hong (Travis) |

## Looked at, and no problem

- Lots by number and product: Odoo does the same.
- Packages, reordering rules and transfers by their automatic number.
- Everything that is found by *System Key* or *System Route Key*: operation types, routes and rules that belong to a warehouse.
- Units by their international code (UN/ECE) for e-invoices.
- The names of operation types, routes and rules that follow a renamed warehouse: Odoo does the same.
- The words of options (*Status*, *Type of Operation* and so on): they belong to the app, not to the data.
- The scan screen, the *Operation Deck* and the Inventory pages: only words of options.
