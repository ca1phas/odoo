# K. Valuation and landed costs

[Back to the overview](README.md). 82 items: 34 same, 5 different, 0 missing, 43 in another module; 5 technical ones stand at the end and are not counted.

## Screens

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="k-001"></a>K-001 | form of product.value `product_value_form_view` | [product_value_views.xml:3](../../addons/stock_account/views/product_value_views.xml#L3) | Other module | Products › Cost | Cost by hand is there; a window to correct the value of one move or lot is not (valuation is Casimir's) |   |
| <a id="k-002"></a>K-002 | list of stock.avco.report `stock_avco_report_view_list` | [stock_avco_audit_report_views.xml:2](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L2) | Other module | Stock Moves › Valuation | Not there: no list of how the average cost of one product came about, step by step (valuation is Casimir's) |   |
| <a id="k-003"></a>K-003 | kanban of stock.landed.cost `stock_landed_cost_view_kanban` | [stock_landed_cost_views.xml:141](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L141) | Different | Landed Costs | Tables only |   |
| <a id="k-004"></a>K-004 | form of stock.landed.cost `view_stock_landed_cost_form` | [stock_landed_cost_views.xml:5](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L5) | Same | Landed Costs › form | Built by Casimir | [S-349](tests.md#s-349) [S-387](tests.md#s-387) |
| <a id="k-005"></a>K-005 | list of stock.landed.cost `view_stock_landed_cost_tree` | [stock_landed_cost_views.xml:111](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L111) | Same | Landed Costs › Landed Costs | Built by Casimir | [S-356](tests.md#s-356) |
| <a id="k-006"></a>K-006 | list of stock.landed.cost `view_stock_landed_cost_tree2` | [stock_landed_cost_views.xml:125](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L125) | Same | Invoices › Landed Costs | The list on a vendor bill | [A-1054](tests.md#a-1054) |

## Buttons

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="k-007"></a>K-007 | Landed Costs `account.move.action_view_landed_costs` | [account_move_views.xml:14](../../addons/stock_landed_costs/views/account_move_views.xml#L14) | Other module | Invoices › Landed Costs | There |   |
| <a id="k-008"></a>K-008 | Create Landed Costs `account.move.button_create_landed_costs` | [account_move_views.xml:21](../../addons/stock_landed_costs/views/account_move_views.xml#L21) | Other module | Invoices › Create Landed Costs | There |   |
| <a id="k-009"></a>K-009 | Cancel `stock.landed.cost.button_cancel` | [stock_landed_cost_views.xml:13](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L13) | Same | Landed Costs › Cancel | Built by Casimir | [S-370](tests.md#s-370) [S-387](tests.md#s-387) |
| <a id="k-010"></a>K-010 | Validate `stock.landed.cost.button_validate` | [stock_landed_cost_views.xml:12](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L12) | Same | Landed Costs › Validate | Built by Casimir | [S-386](tests.md#s-386) [S-354](tests.md#s-354) [S-361](tests.md#s-361) |
| <a id="k-011"></a>K-011 | Compute `stock.landed.cost.compute_landed_cost` | [stock_landed_cost_views.xml:73](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L73) | Same | Landed Costs › Compute | Built by Casimir | [S-377](tests.md#s-377) [S-350](tests.md#s-350) [S-351](tests.md#s-351) |

## Filters

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="k-012"></a>K-012 | Late Activities `stock.landed.cost.activities_overdue` | [stock_landed_cost_views.xml:184](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L184) | Other module | Landed Costs | Not there |   |
| <a id="k-013"></a>K-013 | Today Activities `stock.landed.cost.activities_today` | [stock_landed_cost_views.xml:186](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L186) | Other module | Landed Costs | Not there |   |
| <a id="k-014"></a>K-014 | Future Activities `stock.landed.cost.activities_upcoming_all` | [stock_landed_cost_views.xml:188](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L188) | Other module | Landed Costs | Not there |   |
| <a id="k-015"></a>K-015 | Date `stock.landed.cost.date` | [stock_landed_cost_views.xml:177](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L177) | Different | Operation Deck › Landed Costs; Landed Costs (Filter: Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |   |
| <a id="k-016"></a>K-016 | Done `stock.landed.cost.done` | [stock_landed_cost_views.xml:175](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L175) | Same | Landed Costs › Posted |   | [S-356](tests.md#s-356) |
| <a id="k-017"></a>K-017 | Draft `stock.landed.cost.draft` | [stock_landed_cost_views.xml:174](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L174) | Same | Landed Costs › Draft |   | [S-356](tests.md#s-356) |
| <a id="k-018"></a>K-018 | My Activities `stock.landed.cost.filter_activities_my` | [stock_landed_cost_views.xml:180](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L180) | Other module | Landed Costs | Not there |   |

## Groups

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="k-019"></a>K-019 | Date `stock.landed.cost.group_by_month` | [stock_landed_cost_views.xml:191](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L191) | Different | Operation Deck › Landed Costs | Not offered in the list itself; the Operation Deck has groups for many lists |   |
| <a id="k-020"></a>K-020 | Status `stock.landed.cost.status` | [stock_landed_cost_views.xml:190](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L190) | Different | Operation Deck › Landed Costs | Not offered in the list itself; the Operation Deck has groups for many lists |   |

## Fields

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="k-021"></a>K-021 | Expense Account `account.account.account_stock_expense_id` | [account_account_views.xml:10](../../addons/stock_account/views/account_account_views.xml#L10) | Other module | Chart of Accounts | Not there (valuation is Casimir's) |   |
| <a id="k-022"></a>K-022 | Variation Account `account.account.account_stock_variation_id` | [account_account_views.xml:9](../../addons/stock_account/views/account_account_views.xml#L9) | Same | Chart of Accounts › Variation Account |   | **not tested** |
| <a id="k-023"></a>K-023 | Landed Costs `account.move.is_landed_costs_line` | [account_move_views.xml:27](../../addons/stock_landed_costs/views/account_move_views.xml#L27) | Same | Invoices › Landed Costs |   | [A-1054](tests.md#a-1054) |
| <a id="k-024"></a>K-024 | Computed Value Description `product.value.computed_value_description` | [product_value_views.xml:23](../../addons/stock_account/views/product_value_views.xml#L23) | Other module | Valuation Adjustments | There: old and new cost with a description, without the explanation of the present value |   |
| <a id="k-025"></a>K-025 | Current Value `product.value.current_value` | [product_value_views.xml:15](../../addons/stock_account/views/product_value_views.xml#L15) | Other module | Valuation Adjustments | There: old and new cost with a description, without the explanation of the present value |   |
| <a id="k-026"></a>K-026 | Current Value Description `product.value.current_value_description` | [product_value_views.xml:22](../../addons/stock_account/views/product_value_views.xml#L22) | Other module | Valuation Adjustments | There: old and new cost with a description, without the explanation of the present value |   |
| <a id="k-027"></a>K-027 | Current Value Details `product.value.current_value_details` | [product_value_views.xml:16](../../addons/stock_account/views/product_value_views.xml#L16) | Other module | Valuation Adjustments | There: old and new cost with a description, without the explanation of the present value |   |
| <a id="k-028"></a>K-028 | Description `product.value.description` | [product_value_views.xml:19](../../addons/stock_account/views/product_value_views.xml#L19) | Other module | Valuation Adjustments | There: old and new cost with a description, without the explanation of the present value |   |
| <a id="k-029"></a>K-029 | New Value `product.value.value` | [product_value_views.xml:18](../../addons/stock_account/views/product_value_views.xml#L18) | Other module | Valuation Adjustments | There: old and new cost with a description, without the explanation of the present value |   |
| <a id="k-030"></a>K-030 | Added Value `stock.avco.report.added_value` | [stock_avco_audit_report_views.xml:13](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L13) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-031"></a>K-031 | Unit Cost `stock.avco.report.avco_value` | [stock_avco_audit_report_views.xml:17](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L17) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-032"></a>K-032 | Date `stock.avco.report.date` | [stock_avco_audit_report_views.xml:10](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L10) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-033"></a>K-033 | Description `stock.avco.report.description` | [stock_avco_audit_report_views.xml:11](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L11) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-034"></a>K-034 | Justification `stock.avco.report.justification` | [stock_avco_audit_report_views.xml:18](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L18) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-035"></a>K-035 | Product `stock.avco.report.product_id` | [stock_avco_audit_report_views.xml:9](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L9) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-036"></a>K-036 | Added Quantity `stock.avco.report.quantity` | [stock_avco_audit_report_views.xml:12](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L12) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-037"></a>K-037 | Reference `stock.avco.report.reference` | [stock_avco_audit_report_views.xml:8](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L8) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-038"></a>K-038 | Total Quantity `stock.avco.report.total_quantity` | [stock_avco_audit_report_views.xml:16](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L16) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-039"></a>K-039 | Total Value `stock.avco.report.total_value` | [stock_avco_audit_report_views.xml:15](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L15) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-040"></a>K-040 | Unit Cost `stock.avco.report.value` | [stock_avco_audit_report_views.xml:14](../../addons/stock_account/report/stock_avco_audit_report_views.xml#L14) | Other module | Invoicing | Not there: how the average cost of a product came about, move by move (valuation is Casimir's) |   |
| <a id="k-041"></a>K-041 | Account Journal `stock.landed.cost.account_journal_id` | [stock_landed_cost_views.xml:33](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L33) | Same | Landed Costs › Journal |   | [S-349](tests.md#s-349) [S-360](tests.md#s-360) |
| <a id="k-042"></a>K-042 | Journal Entry `stock.landed.cost.account_move_id` | [stock_landed_cost_views.xml:35](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L35) | Same | Landed Costs › Journal Entry |   | [S-375](tests.md#s-375) [S-377](tests.md#s-377) |
| <a id="k-043"></a>K-043 | Activity Exception Decoration `stock.landed.cost.activity_exception_decoration` | [stock_landed_cost_views.xml:120](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L120) | Other module | Landed Costs | Not there |   |
| <a id="k-044"></a>K-044 | Total `stock.landed.cost.amount_total` | [stock_landed_cost_views.xml:72](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L72) | Same | Landed Costs › Total |   | [S-349](tests.md#s-349) [S-360](tests.md#s-360) [S-368](tests.md#s-368) |
| <a id="k-045"></a>K-045 | Company `stock.landed.cost.company_id` | [stock_landed_cost_views.xml:10](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L10) | Different | Landed Costs | Kept, hidden |   |
| <a id="k-046"></a>K-046 | Cost Lines `stock.landed.cost.cost_lines` | [stock_landed_cost_views.xml:41](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L41) | Same | Landed Costs › Additional Costs |   | [S-349](tests.md#s-349) [S-360](tests.md#s-360) [S-377](tests.md#s-377) |
| <a id="k-047"></a>K-047 | Date `stock.landed.cost.date` | [stock_landed_cost_views.xml:25](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L25) | Same | Landed Costs › Date |   | [S-349](tests.md#s-349) [S-360](tests.md#s-360) |
| <a id="k-048"></a>K-048 | Name `stock.landed.cost.name` | [stock_landed_cost_views.xml:20](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L20) | Same | Landed Costs › Name |   | [S-349](tests.md#s-349) |
| <a id="k-049"></a>K-049 | Picking `stock.landed.cost.picking_ids` | [stock_landed_cost_views.xml:29](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L29) | Same | Landed Costs › Transfers |   | [S-349](tests.md#s-349) [S-360](tests.md#s-360) |
| <a id="k-050"></a>K-050 | State `stock.landed.cost.state` | [stock_landed_cost_views.xml:14](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L14) | Same | Landed Costs › Status |   | [S-387](tests.md#s-387) [S-349](tests.md#s-349) [S-354](tests.md#s-354) |
| <a id="k-051"></a>K-051 | Valuation Adjustment Lines `stock.landed.cost.valuation_adjustment_lines` | [stock_landed_cost_views.xml:77](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L77) | Same | Landed Costs › Valuation Adjustments |   | [S-350](tests.md#s-350) [S-361](tests.md#s-361) [S-375](tests.md#s-375) |
| <a id="k-052"></a>K-052 | Vendor Bill `stock.landed.cost.vendor_bill_id` | [stock_landed_cost_views.xml:36](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L36) | Same | Landed Costs › Vendor Bill |   | [S-349](tests.md#s-349) |
| <a id="k-053"></a>K-053 | Account `stock.landed.cost.lines.account_id` | [stock_landed_cost_views.xml:53](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L53) | Same | Landed Cost Lines › Account |   | [S-374](tests.md#s-374) [S-376](tests.md#s-376) [S-378](tests.md#s-378) |
| <a id="k-054"></a>K-054 | Description `stock.landed.cost.lines.name` | [stock_landed_cost_views.xml:57](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L57) | Same | Landed Cost Lines › Description |   | [S-357](tests.md#s-357) [S-376](tests.md#s-376) |
| <a id="k-055"></a>K-055 | Cost `stock.landed.cost.lines.price_unit` | [stock_landed_cost_views.xml:48](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L48) | Same | Landed Cost Lines › Cost |   | [S-357](tests.md#s-357) [S-376](tests.md#s-376) |
| <a id="k-056"></a>K-056 | Product `stock.landed.cost.lines.product_id` | [stock_landed_cost_views.xml:47](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L47) | Same | Landed Cost Lines › Product |   | [S-357](tests.md#s-357) [S-376](tests.md#s-376) |
| <a id="k-057"></a>K-057 | Split Method `stock.landed.cost.lines.split_method` | [stock_landed_cost_views.xml:52](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L52) | Same | Landed Cost Lines › Split Method |   | [S-357](tests.md#s-357) [S-374](tests.md#s-374) [S-376](tests.md#s-376) |
| <a id="k-058"></a>K-058 | Additional Landed Cost `stock.valuation.adjustment.lines.additional_landed_cost` | [stock_landed_cost_views.xml:87](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L87) | Same | Landed Cost Adjustments › Additional Landed Cost |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |
| <a id="k-059"></a>K-059 | Cost Line `stock.valuation.adjustment.lines.cost_line_id` | [stock_landed_cost_views.xml:92](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L92) | Same | Landed Cost Adjustments › Cost Line |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |
| <a id="k-060"></a>K-060 | New Value `stock.valuation.adjustment.lines.final_cost` | [stock_landed_cost_views.xml:99](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L99) | Same | Landed Cost Adjustments › New Value |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |
| <a id="k-061"></a>K-061 | Original Value `stock.valuation.adjustment.lines.former_cost` | [stock_landed_cost_views.xml:86](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L86) | Same | Landed Cost Adjustments › Original Value |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |
| <a id="k-062"></a>K-062 | Product `stock.valuation.adjustment.lines.product_id` | [stock_landed_cost_views.xml:81](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L81) | Same | Landed Cost Adjustments › Product |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |
| <a id="k-063"></a>K-063 | Quantity `stock.valuation.adjustment.lines.quantity` | [stock_landed_cost_views.xml:82](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L82) | Same | Landed Cost Adjustments › Quantity |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |
| <a id="k-064"></a>K-064 | Volume `stock.valuation.adjustment.lines.volume` | [stock_landed_cost_views.xml:95](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L95) | Same | Landed Cost Adjustments › Volume |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |
| <a id="k-065"></a>K-065 | Weight `stock.valuation.adjustment.lines.weight` | [stock_landed_cost_views.xml:94](../../addons/stock_landed_costs/views/stock_landed_cost_views.xml#L94) | Same | Landed Cost Adjustments › Weight |   | [S-358](tests.md#s-358) [S-379](tests.md#s-379) |

## What happens by itself

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="k-066"></a>K-066 | The value of goods in and out: standard, average, FIFO | [product.py:780](../../addons/stock_account/models/product.py#L780) | Other module | Products › Cost | There: built by Casimir and hong (Travis) |   |
| <a id="k-067"></a>K-067 | A bill or a landed cost that comes later changes the value of the receipt | [stock_landed_cost.py:103](../../addons/stock_landed_costs/models/stock_landed_cost.py#L103) | Other module | Landed Costs › Validate | There: built with Casimir's \*Invoicing\* |   |
| <a id="k-068"></a>K-068 | A place of its own for goods of an owner, without value | [stock_move_line.py:38](../../addons/stock_account/models/stock_move_line.py#L38) | Same | Transfers › Assign Owner |   | [S-224](tests.md#s-224) |

## Refusals and warnings

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="k-069"></a>K-069 | You cannot enable lot valuation because the following products have on-hand quantities without a lot/serial number: %s | [product.py:102](../../addons/stock_account/models/product.py#L102) | Other module | Products | Not there: value kept for each lot (valuation is Casimir's) |   |
| <a id="k-073"></a>K-073 | It exists closing entries after the selected date. Cancel them before generate an entry prior to them | [res_company.py:55](../../addons/stock_account/models/res_company.py#L55) | Other module | Companies › Inventory Period | Closing the stock value of a period is Casimir's; its messages were not compared |   |
| <a id="k-074"></a>K-074 | Everything is correctly closed | [res_company.py:63](../../addons/stock_account/models/res_company.py#L63) | Other module | Companies › Inventory Period | Closing the stock value of a period is Casimir's; its messages were not compared |   |
| <a id="k-075"></a>K-075 | Please set the Journal for Inventory Valuation in the settings. | [res_company.py:65](../../addons/stock_account/models/res_company.py#L65) | Other module | Companies › Stock Journal | There: the field is required |   |
| <a id="k-076"></a>K-076 | Please set the Valuation Account for Inventory Valuation in the settings. | [res_company.py:67](../../addons/stock_account/models/res_company.py#L67) | Other module | Companies › Stock Valuation Account | There: the field is required |   |
| <a id="k-078"></a>K-078 | A lot/serial number is required for product '%s' as it has lot valuation enabled. | [stock_move.py:332](../../addons/stock_account/models/stock_move.py#L332) | Other module | Products | Not there: value kept for each lot (valuation is Casimir's) |   |
| <a id="k-080"></a>K-080 | You cannot modify the scheduled date of operation %s because it falls within a locked fiscal period. | [stock_picking.py:19](../../addons/stock_account/models/stock_picking.py#L19) | Other module | Transfers › Scheduled Date | Not there: a transfer can be dated into a closed period (the lock dates are Casimir's) |   |
| <a id="k-081"></a>K-081 | You cannot change the product type or disable landed cost option because the product is used in an account move line. | [product.py:21](../../addons/stock_landed_costs/models/product.py#L21) | Other module | Products | Not there: the tick for landed costs can be taken off after use (Products is Casimir's) |   |
| <a id="k-082"></a>K-082 | Cost and adjustments lines do not match. You should maybe recompute the landed costs. | [stock_landed_cost.py:109](../../addons/stock_landed_costs/models/stock_landed_cost.py#L109) | Other module | Landed Costs › Validate | There |   |
| <a id="k-083"></a>K-083 | You cannot apply landed costs on the chosen %s(s). Landed costs can only be applied for products with FIFO or average costing method. | [stock_landed_cost.py:179](../../addons/stock_landed_costs/models/stock_landed_cost.py#L179) | Other module | Landed Costs › Compute | There: says that there is nothing to add the costs to |   |
| <a id="k-084"></a>K-084 | Only draft landed costs can be validated | [stock_landed_cost.py:252](../../addons/stock_landed_costs/models/stock_landed_cost.py#L252) | Other module | Landed Costs › Validate | There |   |
| <a id="k-085"></a>K-085 | Please define %s on which those additional costs should apply. | [stock_landed_cost.py:256](../../addons/stock_landed_costs/models/stock_landed_cost.py#L256) | Other module | Landed Costs › Compute | There |   |
| <a id="k-086"></a>K-086 | Please configure Stock Expense Account for product: %s. | [stock_landed_cost.py:358](../../addons/stock_landed_costs/models/stock_landed_cost.py#L358) | Other module | Landed Costs › Validate | There: names the cost without an account |   |
| <a id="k-087"></a>K-087 | Validated landed costs cannot be cancelled, but you could create negative landed costs to reverse them | [stock_landed_cost.py:99](../../addons/stock_landed_costs/models/stock_landed_cost.py#L99) | Other module | Landed Costs | There: Cancel is not offered on a posted one |   |

## Technical, not counted

| No. | Odoo 19 | Where in Odoo | Why |
|---|---|---|---|
| K-070 | You can only get the standard price at a given date for products with 'Standard Price' as cost method. | [product.py:329](../../addons/stock_account/models/product.py#L329) | Technical |
| K-071 | You can only use the '=' operator to search on valuation field. | [product.py:44](../../addons/stock_account/models/product.py#L44) | Technical |
| K-072 | Only the value 'periodic' and 'real_time' are accepted to search on valuation field. | [product.py:46](../../addons/stock_account/models/product.py#L46) | Technical |
| K-077 | You can only adjust valuation for one move at a time. | [stock_move.py:166](../../addons/stock_account/models/stock_move.py#L166) | Technical |
| K-079 | Only is set (= True) is supported in search for remaining_qty. | [stock_move.py:55](../../addons/stock_account/models/stock_move.py#L55) | Technical |
