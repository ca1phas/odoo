# F. Products, Replenish and forecast

[Back to the overview](README.md). 115 items: 75 same, 25 different, 7 missing, 8 in another module; 5 technical ones stand at the end and are not counted.

## Screens

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="f-001"></a>F-001 | list of product.product `product_product_stock_tree` | [product_views.xml:562](../../addons/stock/views/product_views.xml#L562) | Same | Inventory › Reporting › Stock Report |   | [S-1199](tests.md#s-1199) [S-1201](tests.md#s-1201) |
| <a id="f-002"></a>F-002 | graph of report.stock.quantity `stock_report_view_graph` | [report_stock_quantity.xml:4](../../addons/stock/report/report_stock_quantity.xml#L4) | Same | Forecast › By Product; Stock Report › Forecast (view), also the tab Forecast in the panel of a product |   | [S-1203](tests.md#s-1203) [S-1204](tests.md#s-1204) |

## Buttons

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="f-003"></a>F-003 | Putaway Rules `product.category.%(category_open_putaway)d` | [product_views.xml:14](../../addons/stock/views/product_views.xml#L14) | Different | Putaway Rules › Putaway Rules (quick filter Product Category) | No button on the category |   |
| <a id="f-004"></a>F-004 | Inventory at Date `product.product.%(action_inventory_at_date)d` | [product_views.xml:569](../../addons/stock/views/product_views.xml#L569) | Same | Inventory at Date (page) |   | [S-751](tests.md#s-751) UF:WMS-23.1 |
| <a id="f-005"></a>F-005 | Locations `product.product.%(action_view_quants)d` | [product_views.xml:590](../../addons/stock/views/product_views.xml#L590) | Same | Product Variants › Stock by Location |   | [S-1390](tests.md#s-1390) |
| <a id="f-006"></a>F-006 | History `product.product.%(stock_move_line_action)d` | [product_views.xml:586](../../addons/stock/views/product_views.xml#L586) | Same | Product Variants › Moves History |   | [S-1390](tests.md#s-1390) |
| <a id="f-007"></a>F-007 | Lot/Serial Numbers `product.product.action_open_product_lot` | [product_views.xml:394](../../addons/stock/views/product_views.xml#L394) | Different | Lots & Serial Numbers › Lots & Serial Numbers (quick filter Product) | No button on the product |   |
| <a id="f-008"></a>F-008 | View Availability `product.product.action_product_forecast_report` | [product_views.xml:307](../../addons/stock/views/product_views.xml#L307) · [product_views.xml:328](../../addons/stock/views/product_views.xml#L328) · and 1 more | Same | Product Variants › Forecasted |   | [S-1320](tests.md#s-1320) |
| <a id="f-009"></a>F-009 | Min: Max: `product.product.action_view_orderpoints` | [product_views.xml:373](../../addons/stock/views/product_views.xml#L373) · [product_views.xml:388](../../addons/stock/views/product_views.xml#L388) · and 1 more | Same | Product Variants › Reordering Rules |   | [S-1390](tests.md#s-1390) |
| <a id="f-010"></a>F-010 | Putaway Rules `product.product.action_view_related_putaway_rules` | [product_views.xml:406](../../addons/stock/views/product_views.xml#L406) | Different | Putaway Rules › Putaway Rules (quick filter Product) | No button on the product |   |
| <a id="f-011"></a>F-011 | In: Out: `product.product.action_view_stock_move_lines` | [product_views.xml:359](../../addons/stock/views/product_views.xml#L359) | Same | Product Variants › Moves History |   | [S-1390](tests.md#s-1390) |
| <a id="f-012"></a>F-012 | Storage Capacities `product.product.action_view_storage_category_capacity` | [product_views.xml:416](../../addons/stock/views/product_views.xml#L416) | Different | Storage Capacity Lines › Storage Capacities (quick filter Product) | No button on the product |   |
| <a id="f-013"></a>F-013 | Set as Supplier `product.supplierinfo.action_set_supplier` | [stock_replenishment_info.xml:15](../../addons/purchase_stock/wizard/stock_replenishment_info.xml#L15) | Same | Reordering Rules › Replenishment Information › Vendors › Set as Supplier |   | [S-1168](tests.md#s-1168) [S-1169](tests.md#s-1169) [S-1173](tests.md#s-1173) |
| <a id="f-014"></a>F-014 | View Diagram `product.template.%(action_open_routes)d` | [product_views.xml:215](../../addons/stock/views/product_views.xml#L215) | Same | Products › Routes Report (button) |   | [S-1211](tests.md#s-1211) |
| <a id="f-015"></a>F-015 | Lot/Serial Numbers `product.template.action_open_product_lot` | [product_views.xml:517](../../addons/stock/views/product_views.xml#L517) | Different | Lots & Serial Numbers › Lots & Serial Numbers (quick filter Product) | No button on the product |   |
| <a id="f-016"></a>F-016 | `product.template.action_open_quants` | [product_views.xml:192](../../addons/stock/views/product_views.xml#L192) | Same | Products › Stock by Location |   | [S-1390](tests.md#s-1390) |
| <a id="f-017"></a>F-017 | On Hand Forecasted `product.template.action_product_tmpl_forecast_report` | [product_views.xml:445](../../addons/stock/views/product_views.xml#L445) | Same | Products › Forecasted |   | [S-1305](tests.md#s-1305) |
| <a id="f-018"></a>F-018 | Min: Max: `product.template.action_view_orderpoints` | [product_views.xml:479](../../addons/stock/views/product_views.xml#L479) · [product_views.xml:495](../../addons/stock/views/product_views.xml#L495) | Same | Products › Reordering Rules |   | [S-1390](tests.md#s-1390) |
| <a id="f-019"></a>F-019 | Putaway Rules `product.template.action_view_related_putaway_rules` | [product_views.xml:529](../../addons/stock/views/product_views.xml#L529) | Different | Putaway Rules › Putaway Rules (quick filter Product) | No button on the product |   |
| <a id="f-020"></a>F-020 | In: Out: `product.template.action_view_stock_move_lines` | [product_views.xml:502](../../addons/stock/views/product_views.xml#L502) | Same | Products › Moves History |   | [S-1390](tests.md#s-1390) |
| <a id="f-021"></a>F-021 | Storage Capacities `product.template.action_view_storage_category_capacity` | [product_views.xml:539](../../addons/stock/views/product_views.xml#L539) | Different | Storage Capacity Lines › Storage Capacities (quick filter Product) | No button on the product |   |

## Actions

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="f-022"></a>F-022 | Replenish `action_product_replenishment` | [product_views.xml:39](../../addons/stock/views/product_views.xml#L39) | Same | Product Variants › Replenish |   | UF:WMS-13.12 UF:MASTER-08.11 |
| <a id="f-023"></a>F-023 | Routes `action_open_routes` | [product_views.xml:29](../../addons/stock/views/product_views.xml#L29) | Same | Products › Routes Report (button) |   | [S-1211](tests.md#s-1211) |
| <a id="f-024"></a>F-024 | Replenish `action_product_template_replenishment` | [product_views.xml:62](../../addons/stock/views/product_views.xml#L62) | Different | Product Variants › Replenish | On the variant only, not on the product |   |

## Filters

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="f-025"></a>F-025 | To Order `product.product.products_with_negative_forecast` | [product_views.xml:52](../../addons/purchase_stock/views/product_views.xml#L52) | Other module | Purchase | Not there: products to order in the purchase catalogue |   |
| <a id="f-026"></a>F-026 | Available Products `product.product.real_stock_available` | [product_views.xml:170](../../addons/stock/views/product_views.xml#L170) | Same | Product Variants › Filter › Saved › Public › Available Products |   | [S-1304](tests.md#s-1304) |
| <a id="f-027"></a>F-027 | Negative Forecasted Quantity `product.product.real_stock_negative` | [product_views.xml:171](../../addons/stock/views/product_views.xml#L171) | Same | Product Variants › Filter › Saved › Public › Negative Forecasted Quantity |   | [S-1304](tests.md#s-1304) |
| <a id="f-028"></a>F-028 | Suggested `product.product.suggested` | [product_views.xml:50](../../addons/purchase_stock/views/product_views.xml#L50) | Other module | Purchase | Not there: products with a suggested quantity in the purchase catalogue |   |
| <a id="f-029"></a>F-029 | Tracked Stock `product.template.is_storable` | [product_views.xml:156](../../addons/stock/views/product_views.xml#L156) | Same | Products › Filter › Saved › Public › Tracked Stock |   | [S-1304](tests.md#s-1304) |

## Fields

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="f-030"></a>F-030 | Stock Variation `product.category.account_stock_variation_id` | [product_views.xml:36](../../addons/stock_account/views/product_views.xml#L36) | Same | Product Categories › Stock Variation |   | [S-1391](tests.md#s-1391) |
| <a id="f-031"></a>F-031 | Reserve Packagings `product.category.packaging_reserve_method` | [product_views.xml:22](../../addons/stock/views/product_views.xml#L22) | Same | Product Categories › Reserve Packagings |   | UF:WMS-04.12 |
| <a id="f-032"></a>F-032 | Parent Routes `product.category.parent_route_ids` | [product_views.xml:20](../../addons/stock/views/product_views.xml#L20) | Same | Product Categories › Parent Routes |   | [A-2017](tests.md#a-2017) [S-1321](tests.md#s-1321) |
| <a id="f-033"></a>F-033 | Costing Method `product.category.property_cost_method` | [product_views.xml:22](../../addons/stock_account/views/product_views.xml#L22) | Same | Product Categories › Costing Method |   | UF:MRP-02.1 UF:MASTER-07.1 |
| <a id="f-034"></a>F-034 | Price Difference Account `product.category.property_price_difference_account_id` | [product_views.xml:38](../../addons/stock_account/views/product_views.xml#L38) | Other module | Product Categories | Not there: account for the difference between bill price and standard price (valuation is Casimir's) |   |
| <a id="f-035"></a>F-035 | Stock Account `product.category.property_stock_valuation_account_id` | [product_views.xml:35](../../addons/stock_account/views/product_views.xml#L35) | Same | Product Categories › Stock Valuation Account |   | UF:MASTER-07.1 |
| <a id="f-036"></a>F-036 | Inventory Valuation `product.category.property_valuation` | [product_views.xml:23](../../addons/stock_account/views/product_views.xml#L23) | Same | Product Categories › Inventory Valuation |   | UF:MASTER-07.2 |
| <a id="f-037"></a>F-037 | Force Removal Strategy `product.category.removal_strategy_id` | [product_views.xml:21](../../addons/stock/views/product_views.xml#L21) | Same | Product Categories › Force Removal Strategy |   | [S-1402](tests.md#s-1402) |
| <a id="f-038"></a>F-038 | Routes `product.category.route_ids` | [product_views.xml:19](../../addons/stock/views/product_views.xml#L19) | Same | Product Categories › Routes |   | [S-528](tests.md#s-528) [S-529](tests.md#s-529) |
| <a id="f-039"></a>F-039 | Quantity to print `product.label.layout.move_quantity` | [product_label_layout_views.xml:11](../../addons/stock/wizard/product_label_layout_views.xml#L11) | Same | Transfers › Print Labels (Quantity to Print) |   | [S-129](tests.md#s-129) [S-253](tests.md#s-253) |
| <a id="f-040"></a>F-040 | ZPL Preview `product.label.layout.zpl_preview` | [product_label_layout_views.xml:25](../../addons/stock/wizard/product_label_layout_views.xml#L25) | Missing | Transfers › Print Labels | A picture of the label before it is printed |   |
| <a id="f-041"></a>F-041 | ZPL Template `product.label.layout.zpl_template` | [product_label_layout_views.xml:24](../../addons/stock/wizard/product_label_layout_views.xml#L24) | Different | Label Prints › ZPL Template | All sizes on the form Label Prints; the window of a transfer offers ZPL with and without price only | [S-621](tests.md#s-621) |
| <a id="f-042"></a>F-042 | Unit Cost `product.product.avg_cost` | [product_views.xml:72](../../addons/stock_account/views/product_views.xml#L72) | Other module | Product Variants › Cost, Total Value | There (Casimir) |   |
| <a id="f-043"></a>F-043 | Category `product.product.categ_id` | [product_views.xml:573](../../addons/stock/views/product_views.xml#L573) | Same | Products › Category |   | UF:SALES-01.3 |
| <a id="f-044"></a>F-044 | Cost Method `product.product.cost_method` | [product_views.xml:62](../../addons/stock_account/views/product_views.xml#L62) | Other module | Product Categories › Costing Method | There, on the category (Casimir) |   |
| <a id="f-045"></a>F-045 | Product `product.product.display_name` | [product_views.xml:572](../../addons/stock/views/product_views.xml#L572) | Same | Product Variants › Display Name |   | [S-1390](tests.md#s-1390) |
| <a id="f-046"></a>F-046 | Free to Use `product.product.free_qty` | [product_views.xml:290](../../addons/stock/views/product_views.xml#L290) | Same | Inventory › Reporting › Stock Report › Free |   | [S-1199](tests.md#s-1199) [S-1200](tests.md#s-1200) |
| <a id="f-047"></a>F-047 | Incoming `product.product.incoming_qty` | [product_views.xml:581](../../addons/stock/views/product_views.xml#L581) | Same | Inventory › Reporting › Stock Report › Incoming |   | [S-1199](tests.md#s-1199) |
| <a id="f-048"></a>F-048 | Is Storable `product.product.is_storable` | [product_views.xml:288](../../addons/stock/views/product_views.xml#L288) | Same | Products › Track Inventory | On the product | UF:SALES-01.4 |
| <a id="f-049"></a>F-049 | Location `product.product.location_id` | [product_views.xml:276](../../addons/stock/views/product_views.xml#L276) | Same | Inventory › Reporting › Stock Report › All Locations |   | [S-1199](tests.md#s-1199) |
| <a id="f-050"></a>F-050 | Monthly Demand `product.product.monthly_demand` | [product_views.xml:13](../../addons/purchase_stock/views/product_views.xml#L13) | Other module | Purchase | Not there: the monthly demand in the purchase catalogue |   |
| <a id="f-051"></a>F-051 | Nbr Moves In `product.product.nbr_moves_in` | [product_views.xml:363](../../addons/stock/views/product_views.xml#L363) | Different | Product Variants › Moves History | A list, without the number of the last 12 months |   |
| <a id="f-052"></a>F-052 | Nbr Moves Out `product.product.nbr_moves_out` | [product_views.xml:367](../../addons/stock/views/product_views.xml#L367) | Different | Product Variants › Moves History | A list, without the number of the last 12 months |   |
| <a id="f-053"></a>F-053 | Reordering Rules `product.product.nbr_reordering_rules` | [product_views.xml:389](../../addons/stock/views/product_views.xml#L389) | Different | Product Variants › Reordering Rules | The list instead of a number |   |
| <a id="f-054"></a>F-054 | Outgoing `product.product.outgoing_qty` | [product_views.xml:582](../../addons/stock/views/product_views.xml#L582) | Same | Inventory › Reporting › Stock Report › Outgoing |   | [S-1199](tests.md#s-1199) |
| <a id="f-055"></a>F-055 | On Hand `product.product.qty_available` | [product_views.xml:103](../../addons/stock/views/product_views.xml#L103) | Same | Product Variants › On Hand |   | UF:SALES-01.5 UF:WMS-20.1 |
| <a id="f-056"></a>F-056 | Reordering Max Qty `product.product.reordering_max_qty` | [product_views.xml:381](../../addons/stock/views/product_views.xml#L381) | Different | Product Variants › Reordering Rules | In the list on the form |   |
| <a id="f-057"></a>F-057 | Reordering Min Qty `product.product.reordering_min_qty` | [product_views.xml:377](../../addons/stock/views/product_views.xml#L377) | Different | Product Variants › Reordering Rules | In the list on the form |   |
| <a id="f-058"></a>F-058 | Suggested Qty `product.product.suggested_qty` | [product_views.xml:14](../../addons/purchase_stock/views/product_views.xml#L14) | Other module | Purchase | Not there: the suggested quantity in the purchase catalogue |   |
| <a id="f-059"></a>F-059 | Total Value `product.product.total_value` | [product_views.xml:85](../../addons/stock_account/views/product_views.xml#L85) | Same | Product Variants › Total Value |   | [S-224](tests.md#s-224) UF:WMS-20.1 |
| <a id="f-060"></a>F-060 | Type `product.product.type` | [product_views.xml:10](../../addons/purchase_stock/views/product_views.xml#L10) | Same | Product Variants › Product Type |   | UF:MASTER-08.7 |
| <a id="f-061"></a>F-061 | Uom `product.product.uom_id` | [product_views.xml:584](../../addons/stock/views/product_views.xml#L584) | Same | Product Variants › Unit |   | UF:MASTER-08.7 |
| <a id="f-063"></a>F-063 | Forecasted `product.product.virtual_available` | [product_views.xml:113](../../addons/stock/views/product_views.xml#L113) | Same | Product Variants › Forecasted |   | [S-224](tests.md#s-224) UF:WMS-02.4 |
| <a id="f-064"></a>F-064 | Warehouse `product.product.warehouse_id` | [product_views.xml:277](../../addons/stock/views/product_views.xml#L277) | Same | Inventory › Reporting › Stock Report › panel Warehouses |   | [S-1199](tests.md#s-1199) |
| <a id="f-065"></a>F-065 | Last Purchase `product.supplierinfo.last_purchase_date` | [stock_replenishment_info.xml:13](../../addons/purchase_stock/wizard/stock_replenishment_info.xml#L13) | Same | Reordering Rules › Replenishment Information › Vendors › Last Purchase |   | [S-1166](tests.md#s-1166) |
| <a id="f-066"></a>F-066 | Alert Date `product.template.alert_time` | [product_template_views.xml:31](../../addons/product_expiry/views/product_template_views.xml#L31) | Same | Products › Alert Date |   | UF:WMS-09.1 |
| <a id="f-067"></a>F-067 | Origin of Goods `product.template.country_of_origin` | [product_template_view.xml:11](../../addons/stock_delivery/views/product_template_view.xml#L11) | Same | Products › Inventory › Origin of Goods |   | [S-1449](tests.md#s-1449) |
| <a id="f-068"></a>F-068 | Description on Picking `product.template.description_picking` | [product_views.xml:242](../../addons/stock/views/product_views.xml#L242) | Same | Products › Description on Picking |   | [A-2042](tests.md#a-2042) |
| <a id="f-069"></a>F-069 | Description on Receptions `product.template.description_pickingin` | [product_views.xml:236](../../addons/stock/views/product_views.xml#L236) | Same | Products › Description on Receptions |   | [A-2042](tests.md#a-2042) |
| <a id="f-070"></a>F-070 | Description on Delivery Orders `product.template.description_pickingout` | [product_views.xml:239](../../addons/stock/views/product_views.xml#L239) | Same | Products › Description on Delivery Orders |   | [A-2042](tests.md#a-2042) |
| <a id="f-071"></a>F-071 | Expiration Date `product.template.expiration_time` | [product_template_views.xml:16](../../addons/product_expiry/views/product_template_views.xml#L16) | Same | Products › Expiration Date |   | UF:WMS-09.1 |
| <a id="f-072"></a>F-072 | HS Code `product.template.hs_code` | [product_template_view.xml:10](../../addons/stock_delivery/views/product_template_view.xml#L10) | Same | Products › Inventory › HS Code |   | [S-1449](tests.md#s-1449) |
| <a id="f-073"></a>F-073 | Track Inventory `product.template.is_storable` | [product_views.xml:185](../../addons/stock/views/product_views.xml#L185) | Same | Products › Track Inventory |   | UF:SALES-01.4 UF:MASTER-09.3 |
| <a id="f-074"></a>F-074 | Is a Landed Cost `product.template.landed_cost_ok` | [product_views.xml:10](../../addons/stock_landed_costs/views/product_views.xml#L10) | Same | Products › Is a Landed Cost |   | UF:MASTER-09.5 |
| <a id="f-075"></a>F-075 | Location `product.template.location_id` | [product_views.xml:144](../../addons/stock/views/product_views.xml#L144) | Same | Inventory › Reporting › Stock Report › All Locations, lines grouped by product |   | [S-1199](tests.md#s-1199) [S-1201](tests.md#s-1201) |
| <a id="f-076"></a>F-076 | Valuation by Lot/Serial `product.template.lot_valuated` | [product_views.xml:50](../../addons/stock_account/views/product_views.xml#L50) | Other module | Products | Not there: value kept for each lot or serial number (valuation is Casimir's) |   |
| <a id="f-077"></a>F-077 | Nbr Moves In `product.template.nbr_moves_in` | [product_views.xml:506](../../addons/stock/views/product_views.xml#L506) | Different | Products › Moves History | A list, without the number of the last 12 months |   |
| <a id="f-078"></a>F-078 | Nbr Moves Out `product.template.nbr_moves_out` | [product_views.xml:510](../../addons/stock/views/product_views.xml#L510) | Different | Products › Moves History | A list, without the number of the last 12 months |   |
| <a id="f-079"></a>F-079 | Reordering Rules `product.template.nbr_reordering_rules` | [product_views.xml:496](../../addons/stock/views/product_views.xml#L496) | Different | Products › Reordering Rules | The list instead of a number |   |
| <a id="f-080"></a>F-080 | Next Serial `product.template.next_serial` | [product_views.xml:225](../../addons/stock/views/product_views.xml#L225) | Different | Products › Next Serial | Read only, without the zeros in front. Every product counts for itself, also when two have the same beginning | [S-1343](tests.md#s-1343) [S-1346](tests.md#s-1346) [S-1347](tests.md#s-1347) [A-2050](tests.md#a-2050) [A-2051](tests.md#a-2051) [A-2052](tests.md#a-2052) |
| <a id="f-081"></a>F-081 | Inventory Location `product.template.property_stock_inventory` | [product_views.xml:230](../../addons/stock/views/product_views.xml#L230) | Missing | Products | Another inventory loss place for one product |   |
| <a id="f-082"></a>F-082 | Production Location `product.template.property_stock_production` | [product_views.xml:229](../../addons/stock/views/product_views.xml#L229) | Missing | Products | Another production place for one product |   |
| <a id="f-083"></a>F-083 | On Hand `product.template.qty_available` | [product_views.xml:125](../../addons/stock/views/product_views.xml#L125) | Same | Products › On Hand |   | UF:SALES-01.5 UF:WMS-06.9 |
| <a id="f-084"></a>F-084 | Removal Date `product.template.removal_time` | [product_template_views.xml:26](../../addons/product_expiry/views/product_template_views.xml#L26) | Same | Products › Removal Date |   | UF:WMS-09.1 |
| <a id="f-085"></a>F-085 | Reordering Max Qty `product.template.reordering_max_qty` | [product_views.xml:487](../../addons/stock/views/product_views.xml#L487) | Different | Products › Reordering Rules | In the list on the form |   |
| <a id="f-086"></a>F-086 | Reordering Min Qty `product.template.reordering_min_qty` | [product_views.xml:483](../../addons/stock/views/product_views.xml#L483) | Different | Products › Reordering Rules | In the list on the form |   |
| <a id="f-087"></a>F-087 | Responsible `product.template.responsible_id` | [product_views.xml:129](../../addons/stock/views/product_views.xml#L129) | Same | Products › Responsible |   | [S-1185](tests.md#s-1185) |
| <a id="f-088"></a>F-088 | Category Routes `product.template.route_from_categ_ids` | [product_views.xml:217](../../addons/stock/views/product_views.xml#L217) | Different | Product Categories › Routes | The routes of the category are used, but not shown on the product |   |
| <a id="f-089"></a>F-089 | Routes `product.template.route_ids` | [product_views.xml:213](../../addons/stock/views/product_views.xml#L213) | Same | Products › Routes |   | UF:WMS-15.9 UF:MRP-10.1 |
| <a id="f-090"></a>F-090 | Customer Lead Time `product.template.sale_delay` | [product_views.xml:205](../../addons/stock/views/product_views.xml#L205) | Same | Products › Delivery Time |   | UF:SALES-03.8 |
| <a id="f-091"></a>F-091 | Custom Lot/Serial `product.template.serial_prefix_format` | [product_views.xml:224](../../addons/stock/views/product_views.xml#L224) | Different | Products › Custom Lot/Serial; Stock Moves › Generate Serials / Lots | The window shows the beginning and the next number; an empty first number means the next ones (HAP cannot put the two together in a window). A product without it has no numbering, Odoo has one for all of them | [S-1343](tests.md#s-1343) [S-1345](tests.md#s-1345) [S-1346](tests.md#s-1346) [S-1348](tests.md#s-1348) [S-1349](tests.md#s-1349) [A-2050](tests.md#a-2050) [A-2051](tests.md#a-2051) |
| <a id="f-093"></a>F-093 | Default Split Method `product.template.split_method_landed_cost` | [product_views.xml:11](../../addons/stock_landed_costs/views/product_views.xml#L11) | Same | Products › Default Split Method |   | UF:MASTER-09.5 UF:WMS-21.2 |
| <a id="f-094"></a>F-094 | Tracking `product.template.tracking` | [product_views.xml:186](../../addons/stock/views/product_views.xml#L186) | Same | Products › Tracking |   | UF:MASTER-09.3 |
| <a id="f-095"></a>F-095 | Uom `product.template.uom_id` | [product_views.xml:262](../../addons/stock/views/product_views.xml#L262) | Same | Products › Unit |   | UF:MASTER-08.7 |
| <a id="f-097"></a>F-097 | Expiration Date `product.template.use_expiration_date` | [product_template_views.xml:9](../../addons/product_expiry/views/product_template_views.xml#L9) | Same | Products › Use Expiration Date |   | UF:MASTER-09.3 |
| <a id="f-098"></a>F-098 | Best Before Date `product.template.use_time` | [product_template_views.xml:21](../../addons/product_expiry/views/product_template_views.xml#L21) | Same | Products › Best Before Date |   | UF:WMS-09.1 |
| <a id="f-099"></a>F-099 | Forecasted `product.template.virtual_available` | [product_views.xml:126](../../addons/stock/views/product_views.xml#L126) | Same | Products › Forecasted |   | [S-224](tests.md#s-224) UF:WMS-02.4 |
| <a id="f-100"></a>F-100 | Warehouse `product.template.warehouse_id` | [product_views.xml:145](../../addons/stock/views/product_views.xml#L145) | Same | Inventory › Reporting › Stock Report › panel Warehouses, lines grouped by product |   | [S-1199](tests.md#s-1199) [S-1201](tests.md#s-1201) |
| <a id="f-101"></a>F-101 | Date `report.stock.quantity.date` | [report_stock_quantity.xml:9](../../addons/stock/report/report_stock_quantity.xml#L9) | Same | Forecast › By Product; Stock Report › Forecast (view), also the tab Forecast in the panel of a product |   | [S-1203](tests.md#s-1203) |
| <a id="f-102"></a>F-102 | Product `report.stock.quantity.product_id` | [report_stock_quantity.xml:10](../../addons/stock/report/report_stock_quantity.xml#L10) | Same | Forecast › By Product; Stock Report › Forecast (view), also the tab Forecast in the panel of a product |   | [S-1203](tests.md#s-1203) [S-1209](tests.md#s-1209) |
| <a id="f-103"></a>F-103 | Quantity `report.stock.quantity.product_qty` | [report_stock_quantity.xml:11](../../addons/stock/report/report_stock_quantity.xml#L11) | Same | Forecast › By Product; Stock Report › Forecast (view), also the tab Forecast in the panel of a product |   | [S-1203](tests.md#s-1203) [S-1204](tests.md#s-1204) |
| <a id="f-104"></a>F-104 | Package Type `uom.uom.package_type_id` | [uom_uom_views.xml:9](../../addons/stock/views/uom_uom_views.xml#L9) | Missing | Units & Packagings | The package type of a packaging |   |
| <a id="f-105"></a>F-105 | Product Uom `uom.uom.product_uom_ids` | [uom_uom_views.xml:31](../../addons/stock/views/uom_uom_views.xml#L31) | Same | Units & Packagings › Packaging Barcodes |   | UF:MASTER-06.6 |
| <a id="f-106"></a>F-106 | Routes `uom.uom.route_ids` | [uom_uom_views.xml:32](../../addons/stock/views/uom_uom_views.xml#L32) | Missing | Units & Packagings | The routes that come from it |   |

## What happens by itself

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="f-107"></a>F-107 | Expired lots do not count as free to use or forecasted | [product_product.py:11](../../addons/product_expiry/models/product_product.py#L11) | Same | Products › Forecasted; Stock › Free To Use |   | [S-849](tests.md#s-849) [S-850](tests.md#s-850) [S-851](tests.md#s-851) [S-852](tests.md#s-852) [S-853](tests.md#s-853) [S-856](tests.md#s-856) [S-859](tests.md#s-859) |
| <a id="f-108"></a>F-108 | Free quantities, stock value and history at a chosen date | [product.py:163](../../addons/stock/models/product.py#L163) | Same | Inventory at Date (page) |   | [S-751](tests.md#s-751) UF:WMS-23.2 |

## Refusals and warnings

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="f-110"></a>F-110 | Warning!: This product has been used in at least one inventory movement. It is not advised to change the Product Type since it can lead to inconsistencies. A better solution could be to … | [product.py:1126](../../addons/stock/models/product.py#L1126) | Different | Products › Product Type, Track Inventory | Locked while there is stock; Odoo only warns | N35 |
| <a id="f-111"></a>F-111 | This product's company cannot be changed as long as there are stock moves of it belonging to another company. | [product.py:1159](../../addons/stock/models/product.py#L1159) | Missing | Products | EMS works for one company |   |
| <a id="f-112"></a>F-112 | This product's company cannot be changed as long as there are quantities of it belonging to another company. | [product.py:1168](../../addons/stock/models/product.py#L1168) | Missing | Products | EMS works for one company |   |
| <a id="f-113"></a>F-113 | UserError(error_msg) | [product.py:1414](../../addons/stock/models/product.py#L1414) | Same | Units & Packagings | The size of a unit stays once it is saved | N36 |
| <a id="f-114"></a>F-114 | UserError(error_msg) | [product.py:1419](../../addons/stock/models/product.py#L1419) | Same | Units & Packagings | The size of a unit stays once it is saved | N36 |
| <a id="f-115"></a>F-115 | UserError(error_msg) | [product.py:1424](../../addons/stock/models/product.py#L1424) | Same | Units & Packagings | The size of a unit stays once it is saved | N36 |
| <a id="f-116"></a>F-116 | Warning!: You have product(s) in stock that have no lot/serial number. You can assign lot/serial numbers by doing an inventory adjustment. | [product.py:582](../../addons/stock/models/product.py#L582) | Same | Products › Tracking | Said in a notice after the change is saved (built by Casimir) | [S-1058](tests.md#s-1058) |
| <a id="f-117"></a>F-117 | Invalid rule's configuration, the following rule causes an endless loop: %s | [product.py:747](../../addons/stock/models/product.py#L747) | Same | Reordering Rules › Order: the text stands in Replenishment Result |   | [A-2001](tests.md#a-2001) |
| <a id="f-118"></a>F-118 | As other units of measure (ex : %(problem_uom)s) than %(uom)s have already been used for this product, the change of unit of measure can not be done.If you want to change it, please archive … | [product.py:812](../../addons/stock/models/product.py#L812) | Different | Products › Unit | The unit is locked while there is stock or a sale; Odoo refuses only when another unit was used | N35 |
| <a id="f-119"></a>F-119 | As other units of measure (ex : %(problem_uom)s) than %(uom)s have already been used for this product, the change of unit of measure can not be done.If you want to change it, please archive … | [product.py:824](../../addons/stock/models/product.py#L824) | Different | Products › Unit | The unit is locked while there is stock or a sale; Odoo refuses only when another unit was used | N35 |

## Technical, not counted

| No. | Odoo 19 | Where in Odoo | Why |
|---|---|---|---|
| F-062 | Uom Name `product.product.uom_name` | [product_views.xml:346](../../addons/stock/views/product_views.xml#L346) | The label of a unit (kg, m³, mm) |
| F-092 | Show On Hand Qty Status Button `product.template.show_on_hand_qty_status_button` | [product_views.xml:124](../../addons/stock/views/product_views.xml#L124) | Technical |
| F-096 | Uom Name `product.template.uom_name` | [product_views.xml:198](../../addons/stock/views/product_views.xml#L198) | The label of a unit (kg, m³, mm) |
| F-109 | Save the product form before updating the Quantity On Hand. | [product.py:1059](../../addons/stock/models/product.py#L1059) | Technical |
| F-120 | Product model not defined, Please contact your administrator. | [product_label_report.py:22](../../addons/stock/report/product_label_report.py#L22) | Technical |
