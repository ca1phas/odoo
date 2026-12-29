# G. Lots, serial numbers and expiry

[Back to the overview](README.md). 51 items: 28 same, 15 different, 5 missing, 3 in another module.

## Screens

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="g-001"></a>G-001 | form of stock.lot `view_production_lot_form` | [stock_lot_views.xml:3](../../addons/stock/views/stock_lot_views.xml#L3) | Same | Lots & Serial Numbers › form |   | [S-27](tests.md#s-27) [S-592](tests.md#s-592) |
| <a id="g-002"></a>G-002 | kanban of stock.lot `view_production_lot_kanban` | [stock_lot_views.xml:82](../../addons/stock/views/stock_lot_views.xml#L82) | Different | Operation Deck › Products › Lots / Serial Numbers (cards) | No card view on the worksheet |   |
| <a id="g-003"></a>G-003 | list of stock.lot `view_production_lot_tree` | [stock_lot_views.xml:64](../../addons/stock/views/stock_lot_views.xml#L64) | Same | Lots & Serial Numbers › Lots & Serial Numbers |   | [S-27](tests.md#s-27) |

## Buttons

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="g-004"></a>G-004 | Traceability `stock.lot.%(action_stock_report)d` | [stock_lot_views.xml:24](../../addons/stock/views/stock_lot_views.xml#L24) | Same | Lots & Serial Numbers › Traceability |   | [S-1156](tests.md#s-1156) [S-1158](tests.md#s-1158) [S-1159](tests.md#s-1159) [S-1161](tests.md#s-1161) [S-1162](tests.md#s-1162) [S-1163](tests.md#s-1163) |
| <a id="g-005"></a>G-005 | Location `stock.lot.action_lot_open_quants` | [stock_lot_views.xml:19](../../addons/stock/views/stock_lot_views.xml#L19) | Different | Lots & Serial Numbers › Location | The list also names customers and vendors, not only our own places | [S-279](tests.md#s-279) |
| <a id="g-006"></a>G-006 | `stock.lot.action_lot_open_transfers` | [stock_lot_views.xml:16](../../addons/stock/views/stock_lot_views.xml#L16) | Different | Lots & Serial Numbers › Traceability | The list of movements shows the transfer; no number of deliveries | [S-278](tests.md#s-278) |
| <a id="g-007"></a>G-007 | Purchases `stock.lot.action_view_po` | [stock_lot_views.xml:11](../../addons/purchase_stock/views/stock_lot_views.xml#L11) | Same | Lots & Serial Numbers › Purchase Orders (list with its number) |   | [S-1128](tests.md#s-1128) |
| <a id="g-008"></a>G-008 | Sales `stock.lot.action_view_so` | [stock_lot_views.xml:11](../../addons/sale_stock/views/stock_lot_views.xml#L11) | Same | Lots & Serial Numbers › Sales Orders (list with its number) |   | [S-1129](tests.md#s-1129) |

## Filters

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="g-009"></a>G-009 | Late Activities `stock.lot.activities_overdue` | [stock_lot_views.xml:115](../../addons/stock/views/stock_lot_views.xml#L115) | Different | Lots & Serial Numbers › Filter › Saved › Public › Late Activities | Looks at the earliest deadline of the document; Odoo at the deadline of the user. It differs only when several people have an activity on one document | [S-1177](tests.md#s-1177) [S-1178](tests.md#s-1178) |
| <a id="g-010"></a>G-010 | Today Activities `stock.lot.activities_today` | [stock_lot_views.xml:116](../../addons/stock/views/stock_lot_views.xml#L116) | Different | Lots & Serial Numbers › Filter › Saved › Public › Today Activities | Looks at the earliest deadline of the document; Odoo at the deadline of the user. It differs only when several people have an activity on one document | [S-1177](tests.md#s-1177) [S-1178](tests.md#s-1178) |
| <a id="g-011"></a>G-011 | Future Activities `stock.lot.activities_upcoming_all` | [stock_lot_views.xml:117](../../addons/stock/views/stock_lot_views.xml#L117) | Different | Lots & Serial Numbers › Filter › Saved › Public › Future Activities | Looks at the earliest deadline of the document; Odoo at the deadline of the user. It differs only when several people have an activity on one document | [S-1177](tests.md#s-1177) [S-1178](tests.md#s-1178) |
| <a id="g-012"></a>G-012 | At Customer `stock.lot.at_customer` | [stock_lot_views.xml:109](../../addons/stock/views/stock_lot_views.xml#L109) | Same | Lots & Serial Numbers › Filter › Saved › Public › At Customer |   | [S-1133](tests.md#s-1133) |
| <a id="g-013"></a>G-013 | Creation Date `stock.lot.creation_date` | [stock_lot_views.xml:111](../../addons/stock/views/stock_lot_views.xml#L111) | Different | Lots & Serial Numbers › Lots & Serial Numbers (Filter: Creation Time) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |   |
| <a id="g-014"></a>G-014 | Expiration Alerts `stock.lot.expiration_alerts` | [production_lot_views.xml:38](../../addons/product_expiry/views/production_lot_views.xml#L38) | Same | Lots & Serial Numbers › Expiration Alerts |   | [S-280](tests.md#s-280) |
| <a id="g-015"></a>G-015 | My Activities `stock.lot.filter_activities_my` | [stock_lot_views.xml:113](../../addons/stock/views/stock_lot_views.xml#L113) | Same | Lots & Serial Numbers › Filter › Saved › Public › My Activities |   | [S-1177](tests.md#s-1177) [S-1178](tests.md#s-1178) |
| <a id="g-016"></a>G-016 | On Hand `stock.lot.on_hand` | [stock_lot_views.xml:110](../../addons/stock/views/stock_lot_views.xml#L110) | Different | Operation Deck › Lots / Serial Numbers; Lots & Serial Numbers › Lots & Serial Numbers (Filter: On Hand Quantity) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |   |

## Groups

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="g-017"></a>G-017 | Company `stock.lot.group_by_Company` | [stock_lot_views.xml:122](../../addons/stock/views/stock_lot_views.xml#L122) | Missing | Lots & Serial Numbers | EMS works for one company |   |
| <a id="g-018"></a>G-018 | Creation date `stock.lot.group_by_creation_date` | [stock_lot_views.xml:121](../../addons/stock/views/stock_lot_views.xml#L121) | Different | Operation Deck › Lots / Serial Numbers | Not offered in the list itself; the Operation Deck has groups for many lists |   |
| <a id="g-019"></a>G-019 | Location `stock.lot.group_by_location` | [stock_lot_views.xml:120](../../addons/stock/views/stock_lot_views.xml#L120) | Missing | Lots & Serial Numbers | Not offered in the list itself; the Operation Deck has groups for many lists |   |
| <a id="g-020"></a>G-020 | Properties `stock.lot.group_by_lot_properties` | [stock_lot_views.xml:123](../../addons/stock/views/stock_lot_views.xml#L123) | Missing | Lots & Serial Numbers | An administrator adds a field in HAP |   |
| <a id="g-021"></a>G-021 | Product `stock.lot.group_by_product` | [stock_lot_views.xml:119](../../addons/stock/views/stock_lot_views.xml#L119) | Different | Operation Deck › Lots / Serial Numbers | Not offered in the list itself; the Operation Deck has groups for many lists |   |

## Fields

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="g-022"></a>G-022 | Activity `stock.lot.activity_ids` | [stock_lot_views.xml:75](../../addons/stock/views/stock_lot_views.xml#L75) | Different | Lots & Serial Numbers › Activities (tab), Next Activity Deadline (hidden field) | The activities are a tab of the lot; the next deadline is not shown in the lists yet, because that changes views that stood there before (script ready) | [S-1175](tests.md#s-1175) [S-1177](tests.md#s-1177) [S-1182](tests.md#s-1182) |
| <a id="g-023"></a>G-023 | Alert from `stock.lot.alert_date` | [production_lot_views.xml:13](../../addons/product_expiry/views/production_lot_views.xml#L13) | Same | Lots & Serial Numbers › Alert Date |   | [S-309](tests.md#s-309) |
| <a id="g-024"></a>G-024 | Average Cost `stock.lot.avg_cost` | [stock_lot_views.xml:14](../../addons/stock_account/views/stock_lot_views.xml#L14) | Other module | Lots & Serial Numbers | Not there |   |
| <a id="g-025"></a>G-025 | Company `stock.lot.company_id` | [stock_lot_views.xml:10](../../addons/stock/views/stock_lot_views.xml#L10) | Different | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it | [S-633](tests.md#s-633) [S-631](tests.md#s-631) |
| <a id="g-026"></a>G-026 | Create Date `stock.lot.create_date` | [stock_lot_views.xml:72](../../addons/stock/views/stock_lot_views.xml#L72) | Same | Lots & Serial Numbers › Created On |   | **not tested** |
| <a id="g-027"></a>G-027 | Transfers `stock.lot.delivery_count` | [stock_lot_views.xml:17](../../addons/stock/views/stock_lot_views.xml#L17) | Different | Lots & Serial Numbers › Traceability | No button on this form; the list is opened and filtered | [S-278](tests.md#s-278) |
| <a id="g-028"></a>G-028 | Expiration `stock.lot.expiration_date` | [production_lot_views.xml:12](../../addons/product_expiry/views/production_lot_views.xml#L12) | Same | Lots & Serial Numbers › Expiration Date |   | [S-169](tests.md#s-169) |
| <a id="g-029"></a>G-029 | Location `stock.lot.location_id` | [stock_lot_views.xml:51](../../addons/stock/views/stock_lot_views.xml#L51) | Same | Lots & Serial Numbers › Location |   | [S-279](tests.md#s-279) |
| <a id="g-030"></a>G-030 | Properties `stock.lot.lot_properties` | [stock_lot_views.xml:53](../../addons/stock/views/stock_lot_views.xml#L53) | Missing | Lots & Serial Numbers | An administrator adds a field in HAP |   |
| <a id="g-031"></a>G-031 | Lot/Serial Number `stock.lot.name` | [stock_lot_views.xml:33](../../addons/stock/views/stock_lot_views.xml#L33) | Same | Lots & Serial Numbers › Lot/Serial Number |   | [S-169](tests.md#s-169) [S-27](tests.md#s-27) [S-28](tests.md#s-28) |
| <a id="g-032"></a>G-032 | Description `stock.lot.note` | [stock_lot_views.xml:56](../../addons/stock/views/stock_lot_views.xml#L56) | Same | Lots & Serial Numbers › Description |   | [S-169](tests.md#s-169) |
| <a id="g-033"></a>G-033 | Customer `stock.lot.partner_ids` | [stock_lot_views.xml:42](../../addons/stock/views/stock_lot_views.xml#L42) | Different | Lots & Serial Numbers › Customers, Quantity at Customers | Kept for good, also after a return. The customer of a made product reaches the lots that were used in it, one step down; Odoo goes all the way (here: button Traceability) | [S-1129](tests.md#s-1129) [A-2010](tests.md#a-2010) [A-2012](tests.md#a-2012) |
| <a id="g-034"></a>G-034 | Product Expiry Alert `stock.lot.product_expiry_alert` | [production_lot_views.xml:20](../../addons/product_expiry/views/production_lot_views.xml#L20) | Same | Lots & Serial Numbers, Stock, Stock Move Lines › Expiry Status | A coloured sign, Expiring or Expired; Odoo writes the dates in red | [A-2011](tests.md#a-2011) [S-280](tests.md#s-280) [S-1130](tests.md#s-1130) [S-1131](tests.md#s-1131) [S-1214](tests.md#s-1214) [S-1215](tests.md#s-1215) |
| <a id="g-035"></a>G-035 | Product `stock.lot.product_id` | [stock_lot_views.xml:38](../../addons/stock/views/stock_lot_views.xml#L38) | Same | Lots & Serial Numbers › Product |   | [S-169](tests.md#s-169) [S-27](tests.md#s-27) [S-28](tests.md#s-28) |
| <a id="g-036"></a>G-036 | On Hand Quantity `stock.lot.product_qty` | [stock_lot_views.xml:47](../../addons/stock/views/stock_lot_views.xml#L47) | Same | Lots & Serial Numbers › On Hand Quantity |   | [S-278](tests.md#s-278) |
| <a id="g-037"></a>G-037 | Unit `stock.lot.product_uom_id` | [stock_lot_views.xml:49](../../addons/stock/views/stock_lot_views.xml#L49) | Same | Lots & Serial Numbers › Unit |   | [S-278](tests.md#s-278) |
| <a id="g-038"></a>G-038 | Purchase order count `stock.lot.purchase_order_count` | [stock_lot_views.xml:14](../../addons/purchase_stock/views/stock_lot_views.xml#L14) | Same | Lots & Serial Numbers › Purchase Orders (list with its number) |   | [S-1128](tests.md#s-1128) |
| <a id="g-039"></a>G-039 | Reference `stock.lot.ref` | [stock_lot_views.xml:39](../../addons/stock/views/stock_lot_views.xml#L39) | Same | Lots & Serial Numbers › Reference |   | [S-169](tests.md#s-169) |
| <a id="g-040"></a>G-040 | Removal Date `stock.lot.removal_date` | [production_lot_views.xml:15](../../addons/product_expiry/views/production_lot_views.xml#L15) | Same | Lots & Serial Numbers › Removal Date |   | [S-309](tests.md#s-309) |
| <a id="g-041"></a>G-041 | Sale order count `stock.lot.sale_order_count` | [stock_lot_views.xml:14](../../addons/sale_stock/views/stock_lot_views.xml#L14) | Same | Lots & Serial Numbers › Sales Orders (list with its number) |   | [S-1129](tests.md#s-1129) |
| <a id="g-042"></a>G-042 | Cost `stock.lot.standard_price` | [stock_lot_views.xml:16](../../addons/stock_account/views/stock_lot_views.xml#L16) | Other module | Lots & Serial Numbers | Not there |   |
| <a id="g-043"></a>G-043 | Total Value `stock.lot.total_value` | [stock_lot_views.xml:12](../../addons/stock_account/views/stock_lot_views.xml#L12) | Other module | Lots & Serial Numbers | Not there: value kept for each lot (valuation is Casimir's) |   |
| <a id="g-044"></a>G-044 | Best before `stock.lot.use_date` | [production_lot_views.xml:14](../../addons/product_expiry/views/production_lot_views.xml#L14) | Same | Lots & Serial Numbers › Best Before Date |   | [S-309](tests.md#s-309) [S-592](tests.md#s-592) |

## What happens by itself

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="g-045"></a>G-045 | An alert for lots that reach their alert date | [production_lot.py:82](../../addons/product_expiry/models/production_lot.py#L82) | Same | Lots & Serial Numbers › Activities; every morning at 06:15 | When the product has no Responsible the to-do has no name; Odoo gives it to its system user | [A-2013](tests.md#a-2013) [S-1134](tests.md#s-1134) |
| <a id="g-046"></a>G-046 | The dates of a lot are worked out from the product | [production_lot.py:59](../../addons/product_expiry/models/production_lot.py#L59) | Same | Lots & Serial Numbers |   | UF:WMS-09.1 UF:WMS-09.6 |

## Refusals and warnings

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="g-047"></a>G-047 | The combination of lot/serial number and product must be unique within a company including when no company is defined. The following combinations contain duplicates: %(error_lines)s | [stock_lot.py:121](../../addons/stock/models/stock_lot.py#L121) | Same | Lots & Serial Numbers |   | [S-28](tests.md#s-28) [S-29](tests.md#s-29) |
| <a id="g-048"></a>G-048 | You are not allowed to create a lot or serial number with this operation type. To change this, go on the operation type and tick the box "Create New Lots/Serial Numbers". | [stock_lot.py:133](../../addons/stock/models/stock_lot.py#L133) | Same | Operation Types › Create New Lots/Serial Numbers |   | [S-170](tests.md#s-170) [S-173](tests.md#s-173) |
| <a id="g-049"></a>G-049 | You can only move a lot/serial to a new location if it exists in a single location. | [stock_lot.py:179](../../addons/stock/models/stock_lot.py#L179) | Different | Stock › Relocate | A lot has no field Location to change; its stock line is relocated | [S-20](tests.md#s-20) |
| <a id="g-050"></a>G-050 | You cannot change the company of a lot/serial number currently in a location belonging to another company. | [stock_lot.py:191](../../addons/stock/models/stock_lot.py#L191) | Missing | Lots & Serial Numbers | EMS works for one company |   |
| <a id="g-051"></a>G-051 | You are not allowed to change the product linked to a serial or lot number if some stock moves have already been created with that number. This would lead to inconsistencies in your stock. | [stock_lot.py:195](../../addons/stock/models/stock_lot.py#L195) | Same | Lots & Serial Numbers › Product |   | [S-949](tests.md#s-949) UF:WMS-09.5 |
