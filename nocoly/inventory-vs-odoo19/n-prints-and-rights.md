# N. Prints, automatic actions, messages and rights

[Back to the overview](README.md). 91 items: 42 same, 19 different, 23 missing, 7 in another module; 9 technical ones stand at the end and are not counted.

## Rights and functions that are switched on

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-001"></a>N-001 | Manage Push and Pull inventory flows `group_adv_location` | [stock_security.xml:50](../../addons/stock/security/stock_security.xml#L50) | Different | always on | No switch |   |
| <a id="n-002"></a>N-002 | Include expiration dates on delivery slip `group_expiry_date_on_delivery_slip` | [stock_security.xml:4](../../addons/product_expiry/security/stock_security.xml#L4) | Same | Transfers › Print › Delivery Slip (also printed by itself after Validate) |   | [S-1191](tests.md#s-1191) [S-1193](tests.md#s-1193) |
| <a id="n-003"></a>N-003 | Display Serial & Lot Number in Delivery Slips `group_lot_on_delivery_slip` | [stock_security.xml:42](../../addons/stock/security/stock_security.xml#L42) | Different | always on | Lots always stand on the delivery slip |   |
| <a id="n-004"></a>N-004 | Display Serial & Lot Number on Invoices `group_lot_on_invoice` | [stock_account_security.xml:4](../../addons/stock_account/security/stock_account_security.xml#L4) | Other module | Companies › Display Lots & Serial Numbers on Invoices | There since 28 Dec, built by Casimir, not tested by Inventory |   |
| <a id="n-005"></a>N-005 | Manage Lots / Serial Numbers `group_production_lot` | [stock_security.xml:34](../../addons/stock/security/stock_security.xml#L34) | Different | Products › Tracking | No switch: decided on each product |   |
| <a id="n-006"></a>N-006 | Use Reception Report `group_reception_report` | [stock_security.xml:66](../../addons/stock/security/stock_security.xml#L66) | Different | Operation Types › Show Allocation | For each operation type |   |
| <a id="n-007"></a>N-007 | Print GS1 Barcodes for Lot & Serial Numbers `group_stock_lot_print_gs1` | [stock_security.xml:38](../../addons/stock/security/stock_security.xml#L38) | Different | Operation Types › GS1 Code on Lot Labels | For each operation type, not for the company | [S-603](tests.md#s-603) |
| <a id="n-008"></a>N-008 | Administrator `group_stock_manager` | [stock_security.xml:16](../../addons/stock/security/stock_security.xml#L16) | Same | Role Inventory Administrator |   | [S-813](tests.md#s-813) [S-1476](tests.md#s-1476) [S-1497](tests.md#s-1497) |
| <a id="n-009"></a>N-009 | Manage Multiple Stock Locations `group_stock_multi_locations` | [stock_security.xml:26](../../addons/stock/security/stock_security.xml#L26) | Different | always on | No switch: every company sees locations |   |
| <a id="n-010"></a>N-010 | Manage Multiple Warehouses `group_stock_multi_warehouses` | [stock_security.xml:30](../../addons/stock/security/stock_security.xml#L30) | Different | always on | No switch |   |
| <a id="n-011"></a>N-011 | Require a signature on your delivery orders `group_stock_sign_delivery` | [stock_security.xml:62](../../addons/stock/security/stock_security.xml#L62) | Different | always on | Sign can be pressed on every delivery, it is never demanded |   |
| <a id="n-012"></a>N-012 | User `group_stock_user` | [stock_security.xml:10](../../addons/stock/security/stock_security.xml#L10) | Same | Role Inventory User |   | [S-705](tests.md#s-705) [S-706](tests.md#s-706) [S-707](tests.md#s-707) [S-708](tests.md#s-708) [S-1454](tests.md#s-1454) [S-1455](tests.md#s-1455) [S-1475](tests.md#s-1475) [S-1514](tests.md#s-1514) |
| <a id="n-013"></a>N-013 | Manage Packages `group_tracking_lot` | [stock_security.xml:46](../../addons/stock/security/stock_security.xml#L46) | Different | always on | No switch |   |
| <a id="n-014"></a>N-014 | Manage Different Stock Owners `group_tracking_owner` | [stock_security.xml:54](../../addons/stock/security/stock_security.xml#L54) | Different | always on | No switch |   |
| <a id="n-015"></a>N-015 | A warning can be set on a partner (Stock) `group_warning_stock` | [stock_security.xml:58](../../addons/stock/security/stock_security.xml#L58) | Different | always on | No switch: a text on the contact is shown |   |

## Record rules

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-016"></a>N-016 | Product Value multi-company `product_value_rule` | [stock_account_security.xml:14](../../addons/stock_account/security/stock_account_security.xml#L14) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-017"></a>N-017 | Stock Average Cost Report multi-company `stock_avco_report_rule` | [stock_account_security.xml:8](../../addons/stock_account/security/stock_account_security.xml#L8) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-018"></a>N-018 | stock_landed_cost multi-company `stock_landed_cost_rule` | [stock_landed_cost_security.xml:4](../../addons/stock_landed_costs/security/stock_landed_cost_security.xml#L4) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-019"></a>N-019 | stock_move_line multi-company `stock_move_line_rule` | [stock_security.xml:114](../../addons/stock/security/stock_security.xml#L114) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-020"></a>N-020 | stock_move multi-company `stock_move_rule` | [stock_security.xml:108](../../addons/stock/security/stock_security.xml#L108) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-021"></a>N-021 | stock_picking multi-company `stock_picking_rule` | [stock_security.xml:72](../../addons/stock/security/stock_security.xml#L72) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-022"></a>N-022 | Stock Operation Type multi-company `stock_picking_type_rule` | [stock_security.xml:78](../../addons/stock/security/stock_security.xml#L78) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-023"></a>N-023 | Stock Production Lot multi-company `stock_production_lot_rule` | [stock_security.xml:90](../../addons/stock/security/stock_security.xml#L90) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-024"></a>N-024 | Stock Operation Type multi-company `stock_putaway_rule_rule` | [stock_security.xml:84](../../addons/stock/security/stock_security.xml#L84) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-025"></a>N-025 | stock_warehouse.orderpoint multi-company `stock_warehouse_orderpoint_rule` | [stock_security.xml:126](../../addons/stock/security/stock_security.xml#L126) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-026"></a>N-026 | Delivery Carrier multi-company `delivery_carrier_comp_rule` | [ir_rules.xml:4](../../addons/delivery/security/ir_rules.xml#L4) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-027"></a>N-027 | report_stock_quantity_flow multi-company `report_stock_quantity_flow_comp_rule` | [stock_security.xml:156](../../addons/stock/security/stock_security.xml#L156) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-028"></a>N-028 | Location multi-company `stock_location_comp_rule` | [stock_security.xml:102](../../addons/stock/security/stock_security.xml#L102) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-029"></a>N-029 | stock_package multi-company `stock_package_comp_rule` | [stock_security.xml:144](../../addons/stock/security/stock_security.xml#L144) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-030"></a>N-030 | stock.picking.batch multi-company `stock_picking_batch_multicompany_rule` | [stock_picking_batch_security.xml:4](../../addons/stock_picking_batch/security/stock_picking_batch_security.xml#L4) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-031"></a>N-031 | stock_quant multi-company `stock_quant_rule` | [stock_security.xml:120](../../addons/stock/security/stock_security.xml#L120) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-032"></a>N-032 | stock_route multi-company `stock_location_route_comp_rule` | [stock_security.xml:138](../../addons/stock/security/stock_security.xml#L138) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-033"></a>N-033 | product_pulled_flow multi-company `product_pulled_flow_comp_rule` | [stock_security.xml:132](../../addons/stock/security/stock_security.xml#L132) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-034"></a>N-034 | stock_scrap_company multi-company `stock_scrap_company_rule` | [stock_security.xml:150](../../addons/stock/security/stock_security.xml#L150) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-035"></a>N-035 | stock_storage_category multi-company `stock_storage_category_rule` | [stock_security.xml:162](../../addons/stock/security/stock_security.xml#L162) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-036"></a>N-036 | Warehouse multi-company `stock_warehouse_comp_rule` | [stock_security.xml:96](../../addons/stock/security/stock_security.xml#L96) | Missing | Roles | Nobody is limited to the records of one company |   |
| <a id="n-037"></a>N-037 | Stock User Sales Orders Line `sale_order_line_rule_stock_user` | [sale_stock_security.xml:13](../../addons/sale_stock/security/sale_stock_security.xml#L13) | Same | Role Inventory User | Reads the order with its lines and quantities; no button on it | [S-1473](tests.md#s-1473) |
| <a id="n-038"></a>N-038 | SMS Template: stock manager CUD on stock picking templates `ir_rule_sms_template_stock_manager` | [sms_security.xml:4](../../addons/stock_sms/security/sms_security.xml#L4) | Missing |   | Part of the text message at Validate |   |
| <a id="n-039"></a>N-039 | Portal Follower Transfers `stock_picking_rule_portal` | [sale_stock_security.xml:6](../../addons/sale_stock/security/sale_stock_security.xml#L6) | Other module | Orders | Not there: the customer sees the transfers of the order in the customer portal (Sales is Casimir's) |   |

## Pages

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-040"></a>N-040 | Inventory Valuation `action_report_stock_valuation` | [stock_valuation_report.xml:3](../../addons/stock_account/report/stock_valuation_report.xml#L3) | Other module | Accounting Reports › Inventory Valuation | There: built by Casimir |   |
| <a id="n-041"></a>N-041 | Traceability Report `action_stock_report` | [stock_traceability_report_data.xml:4](../../addons/stock/data/stock_traceability_report_data.xml#L4) | Same | Lots & Serial Numbers and Transfers › Traceability; Lots & Serial Numbers › Print › Traceability Report |   | [S-1156](tests.md#s-1156) [S-1157](tests.md#s-1157) [S-1158](tests.md#s-1158) [S-1160](tests.md#s-1160) [S-1162](tests.md#s-1162) |
| <a id="n-042"></a>N-042 | Forecasted Report `stock_forecasted_product_product_action` | [stock_forecasted.xml:4](../../addons/stock/views/stock_forecasted.xml#L4) | Same | Forecast › By Product; Stock Report › Forecast (view), also the tab Forecast in the panel of a product |   | [S-1203](tests.md#s-1203) [S-1204](tests.md#s-1204) [S-1205](tests.md#s-1205) [S-1206](tests.md#s-1206) [S-1207](tests.md#s-1207) |
| <a id="n-043"></a>N-043 | Forecasted Report `stock_forecasted_product_template_action` | [stock_forecasted.xml:10](../../addons/stock/views/stock_forecasted.xml#L10) | Same | Forecast › By Product; Stock Report › Forecast (view), also the tab Forecast in the panel of a product |   | [S-1203](tests.md#s-1203) [S-1207](tests.md#s-1207) |
| <a id="n-044"></a>N-044 | Reception Report `stock_reception_action` | [report_stock_reception.xml:38](../../addons/stock/report/report_stock_reception.xml#L38) | Same | Transfers › Allocation |   | [S-4](tests.md#s-4) [S-7](tests.md#s-7) [S-758](tests.md#s-758) [S-1313](tests.md#s-1313) [S-1335](tests.md#s-1335) [S-1337](tests.md#s-1337) [S-1338](tests.md#s-1338) [S-1340](tests.md#s-1340) |

## Buttons

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-046"></a>N-046 | `maintenance.equipment.action_open_matched_serial` | [maintenance_views.xml:13](../../addons/stock_maintenance/views/maintenance_views.xml#L13) | Other module | Equipment › Serial Number | Not there: no link from the equipment to the lot (Maintenance) |   |
| <a id="n-047"></a>N-047 | Shipping Methods `res.config.settings.%(delivery.action_delivery_carrier_form)d` | [res_config_settings_views.xml:16](../../addons/delivery/wizard/res_config_settings_views.xml#L16) | Same | Settings (page) | A link | UF:MASTER-14.3 |
| <a id="n-048"></a>N-048 | Attributes `res.config.settings.%(product.attribute_action)d` | [res_config_settings_views.xml:139](../../addons/stock/views/res_config_settings_views.xml#L139) | Same | Settings (page) | A link | UF:MASTER-14.3 |
| <a id="n-049"></a>N-049 | Locations `res.config.settings.%(stock.action_location_form)d` | [res_config_settings_views.xml:189](../../addons/stock/views/res_config_settings_views.xml#L189) | Same | Settings (page) | A link | UF:MASTER-14.3 |
| <a id="n-050"></a>N-050 | Set Warehouse Routes `res.config.settings.%(stock.action_warehouse_form)d` | [res_config_settings_views.xml:197](../../addons/stock/views/res_config_settings_views.xml#L197) | Same | Settings (page) | A link | UF:MASTER-14.3 |
| <a id="n-051"></a>N-051 | Units & Packagings `res.config.settings.%(uom.product_uom_form_action)d` | [res_config_settings_views.xml:147](../../addons/stock/views/res_config_settings_views.xml#L147) | Same | Settings (page) | A link | UF:MASTER-14.3 |

## Actions

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-052"></a>N-052 | Adjust Valuation `stock_move_action_adjust_valuation` | [stock_move_views.xml:57](../../addons/stock_account/views/stock_move_views.xml#L57) | Other module | Stock Moves › Valuation | Not there: the value of a single move cannot be corrected (valuation is Casimir's) |   |
| <a id="n-053"></a>N-053 | Relocate `action_stock_quant_relocate` | [stock_quant_views.xml:349](../../addons/stock/views/stock_quant_views.xml#L349) | Same | Stock › Relocate |   | [S-723](tests.md#s-723) [S-19](tests.md#s-19) [S-20](tests.md#s-20) |
| <a id="n-056"></a>N-056 | Set to quantity on hand `action_view_set_quants_tree` | [stock_quant_views.xml:325](../../addons/stock/views/stock_quant_views.xml#L325) | Same | Stock › Set to Quantity On Hand |   | [S-35](tests.md#s-35) [S-53](tests.md#s-53) [S-98](tests.md#s-98) |
| <a id="n-057"></a>N-057 | Set to 0 `action_view_set_to_zero_quants_tree` | [stock_quant_views.xml:337](../../addons/stock/views/stock_quant_views.xml#L337) | Same | Stock › Set to 0 |   | [S-36](tests.md#s-36) [S-96](tests.md#s-96) |
| <a id="n-059"></a>N-059 | Revert Inventory Adjustment `action_revert_inventory_adjustment` | [stock_move_line_views.xml:216](../../addons/stock/views/stock_move_line_views.xml#L216) | Same | Stock Move Lines › Revert Inventory Adjustment |   | [S-58](tests.md#s-58) [S-59](tests.md#s-59) |
| <a id="n-060"></a>N-060 | Labels `action_print_labels` | [stock_picking_views.xml:477](../../addons/stock/views/stock_picking_views.xml#L477) | Same | Transfers, ticked › Print Labels; Batch Transfers › Print Labels |   | [S-129](tests.md#s-129) [S-193](tests.md#s-193) [S-253](tests.md#s-253) [S-1105](tests.md#s-1105) [S-1106](tests.md#s-1106) [S-1107](tests.md#s-1107) |
| <a id="n-061"></a>N-061 | Scrap `action_scrap` | [stock_picking_views.xml:502](../../addons/stock/views/stock_picking_views.xml#L502) | Same | Transfers › Scrap |   | [S-13](tests.md#s-13) [S-138](tests.md#s-138) |
| <a id="n-062"></a>N-062 | Lock/Unlock `action_toggle_is_locked` | [stock_picking_views.xml:490](../../addons/stock/views/stock_picking_views.xml#L490) | Same | Transfers › Undo or Stop › Unlock, Lock |   | [S-881](tests.md#s-881) [S-883](tests.md#s-883) [S-884](tests.md#s-884) [S-886](tests.md#s-886) [S-890](tests.md#s-890) [S-895](tests.md#s-895) [S-896](tests.md#s-896) [S-899](tests.md#s-899) [S-901](tests.md#s-901) [S-906](tests.md#s-906) [S-908](tests.md#s-908) [S-909](tests.md#s-909) |
| <a id="n-063"></a>N-063 | Unreserve `action_unreserve_picking` | [stock_picking_views.xml:465](../../addons/stock/views/stock_picking_views.xml#L465) | Same | Transfers, ticked › Unreserve; Batch Transfers › Unreserve |   | [S-114](tests.md#s-114) [S-143](tests.md#s-143) [S-191](tests.md#s-191) [S-1104](tests.md#s-1104) |
| <a id="n-064"></a>N-064 | Validate `action_validate_picking` | [stock_picking_views.xml:451](../../addons/stock/views/stock_picking_views.xml#L451) | Same | Transfers, ticked › Validate; Batch Transfers › Validate |   | [S-7](tests.md#s-7) [S-12](tests.md#s-12) [S-775](tests.md#s-775) [S-1101](tests.md#s-1101) [S-1104](tests.md#s-1104) |
| <a id="n-069"></a>N-069 | Split `stock_split_picking` | [stock_picking_views.xml:701](../../addons/stock/views/stock_picking_views.xml#L701) | Same | Transfers › Split |   | [S-132](tests.md#s-132) [S-134](tests.md#s-134) |
| <a id="n-071"></a>N-071 | Merge `action_merge_batch_picking` | [stock_picking_batch_views.xml:329](../../addons/stock_picking_batch/views/stock_picking_batch_views.xml#L329) | Same | Batch Transfers › Merge |   | [S-196](tests.md#s-196) |
| <a id="n-072"></a>N-072 | Unreserve `action_unreserve_batch_picking` | [stock_picking_batch_views.xml:317](../../addons/stock_picking_batch/views/stock_picking_batch_views.xml#L317) | Same | Batch Transfers › Unreserve |   | [S-191](tests.md#s-191) |

## Fields

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-073"></a>N-073 | Used in location `maintenance.equipment.location_id` | [maintenance_views.xml:18](../../addons/stock_maintenance/views/maintenance_views.xml#L18) | Other module | Equipment | Not there (Maintenance) |   |
| <a id="n-074"></a>N-074 | Serial Number `maintenance.equipment.serial_no` | [maintenance_views.xml:14](../../addons/stock_maintenance/views/maintenance_views.xml#L14) | Same | Equipment › Serial Number |   | N09 |
| <a id="n-075"></a>N-075 | Default Warehouse `res.users.property_warehouse_id` | [res_users_views.xml:10](../../addons/sale_stock/views/res_users_views.xml#L10) | Different | Default Warehouses; Orders › Warehouse | Without a line for the salesperson the field stays empty and has to be filled (decided by Li Wei, 28 Dec); Odoo takes the first warehouse | [S-1147](tests.md#s-1147) [A-2018](tests.md#a-2018) |

## Prints

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-076"></a>N-076 | Product Label (ZPL) `label_product_product` | [stock_report_views.xml:121](../../addons/stock/report/stock_report_views.xml#L121) | Same | Label Prints; Transfers › Print Labels |   | [S-614](tests.md#s-614) [S-621](tests.md#s-621) |
| <a id="n-077"></a>N-077 | Product Routes Report `action_report_stock_rule` | [stock_report_views.xml:114](../../addons/stock/report/stock_report_views.xml#L114) | Different | Products › Routes Report (button); Stock Report › Product Routes (view) | Columns in the way of the goods; a pull rule is drawn to the place to which EMS sends the goods | [S-1210](tests.md#s-1210) [S-1211](tests.md#s-1211) [S-1212](tests.md#s-1212) |
| <a id="n-078"></a>N-078 | Packaging Barcodes (ZPL) `label_packaging_barcode` | [stock_report_views.xml:157](../../addons/stock/report/stock_report_views.xml#L157) | Missing | Units & Packagings › Packaging Barcodes | A label with the barcode of a pack (ZPL) |   |
| <a id="n-079"></a>N-079 | Location Barcode `action_report_location_barcode` | [stock_report_views.xml:81](../../addons/stock/report/stock_report_views.xml#L81) | Same | Locations › Location Barcode (print) |   | [S-1396](tests.md#s-1396) |
| <a id="n-080"></a>N-080 | Lot/Serial Number (PDF) `action_report_lot_label` | [stock_report_views.xml:92](../../addons/stock/report/stock_report_views.xml#L92) | Same | Lots & Serial Numbers › Lot/Serial Label (print) |   | [S-592](tests.md#s-592) |
| <a id="n-081"></a>N-081 | Lot/Serial Number (ZPL) `label_lot_template` | [stock_report_views.xml:130](../../addons/stock/report/stock_report_views.xml#L130) | Same | Label Prints; Transfers › Print Labels |   | [S-603](tests.md#s-603) [S-623](tests.md#s-623) |
| <a id="n-082"></a>N-082 | Reception Report Label `label_picking` | [stock_report_views.xml:175](../../addons/stock/report/stock_report_views.xml#L175) | Same | Transfers › Reception Report Labels (print) |   | [S-556](tests.md#s-556) |
| <a id="n-083"></a>N-083 | Package Barcode with Contents `action_report_package_barcode` | [stock_report_views.xml:45](../../addons/stock/report/stock_report_views.xml#L45) | Same | Packages › Package Contents (print) |   | [S-1398](tests.md#s-1398) |
| <a id="n-084"></a>N-084 | Package Barcode (PDF) `action_report_package_barcode_small` | [stock_report_views.xml:63](../../addons/stock/report/stock_report_views.xml#L63) | Same | Packages › Package Label (print) |   | [S-589](tests.md#s-589) [S-647](tests.md#s-647) |
| <a id="n-085"></a>N-085 | Package Barcode (ZPL) `label_package_template` | [stock_report_views.xml:139](../../addons/stock/report/stock_report_views.xml#L139) | Same | Packages › ZPL File |   | [S-599](tests.md#s-599) [S-600](tests.md#s-600) |
| <a id="n-086"></a>N-086 | Package Barcode with Contents `action_report_package_history_barcode` | [stock_report_views.xml:54](../../addons/stock/report/stock_report_views.xml#L54) | Different | Packages › Package Contents (print) | From the package, not from its history |   |
| <a id="n-087"></a>N-087 | Package Barcode (PDF) `action_report_package_history_barcode_small` | [stock_report_views.xml:72](../../addons/stock/report/stock_report_views.xml#L72) | Different | Packages › Package Label (print) | From the package, not from its history |   |
| <a id="n-088"></a>N-088 | Package Barcode (ZPL) `label_package_history_template` | [stock_report_views.xml:148](../../addons/stock/report/stock_report_views.xml#L148) | Different | Packages › ZPL File | From the package, not from its history | [S-600](tests.md#s-600) |
| <a id="n-089"></a>N-089 | Delivery Slip `action_report_delivery` | [stock_report_views.xml:14](../../addons/stock/report/stock_report_views.xml#L14) | Same | Transfers › Print › Delivery Slip (also printed by itself after Validate) |   | [S-1191](tests.md#s-1191) [S-1192](tests.md#s-1192) [S-1193](tests.md#s-1193) [S-1195](tests.md#s-1195) |
| <a id="n-090"></a>N-090 | Picking Operations `action_report_picking` | [stock_report_views.xml:4](../../addons/stock/report/stock_report_views.xml#L4) | Same | Transfers › Print › Picking Operations |   | [A-2042](tests.md#a-2042) [S-1194](tests.md#s-1194) [S-1195](tests.md#s-1195) |
| <a id="n-091"></a>N-091 | Packages `action_report_picking_packages` | [stock_report_views.xml:24](../../addons/stock/report/stock_report_views.xml#L24) | Same | Transfers › Packages (print) |   | [S-602](tests.md#s-602) |
| <a id="n-092"></a>N-092 | Return slip `return_label_report` | [report_return_slip.xml:45](../../addons/stock/report/report_return_slip.xml#L45) | Same | Transfers › Return Slip (print) | Without Odoo's extra barcode that starts a return in the paid Barcode app | [S-559](tests.md#s-559) [S-559](tests.md#s-559) |
| <a id="n-093"></a>N-093 | Reception Report `stock_reception_report_action` | [report_stock_reception.xml:31](../../addons/stock/report/report_stock_reception.xml#L31) | Same | Transfers › Reception Report (print); Allocation |   | [A-2048](tests.md#a-2048) [S-651](tests.md#s-651) [S-1313](tests.md#s-1313) [S-1335](tests.md#s-1335) [S-1337](tests.md#s-1337) [S-1338](tests.md#s-1338) [S-1340](tests.md#s-1340) |
| <a id="n-094"></a>N-094 | Batch Transfer `action_report_picking_batch` | [stock_picking_batch_report_views.xml:4](../../addons/stock_picking_batch/report/stock_picking_batch_report_views.xml#L4) | Different | Batch Transfers › Batch Transfer (print) | One list of all lines; Odoo makes a block for each pair of places | [A-851](tests.md#a-851) |
| <a id="n-095"></a>N-095 | Operation type (PDF) `action_report_picking_type_label` | [stock_report_views.xml:103](../../addons/stock/report/stock_report_views.xml#L103) | Same | Operation Types › Operation Type Barcode (print) |   | [S-1397](tests.md#s-1397) |
| <a id="n-096"></a>N-096 | Operation type (ZPL) `label_picking_type` | [stock_report_views.xml:166](../../addons/stock/report/stock_report_views.xml#L166) | Different | Operation Types › Operation Type Barcode (print) | As a page, not as ZPL |   |
| <a id="n-097"></a>N-097 | Count Sheet `action_report_inventory` | [stock_report_views.xml:35](../../addons/stock/report/stock_report_views.xml#L35) | Same | Stock, ticked lines › Print › Count Sheet; Locations › Print › Count Sheet |   | [A-852](tests.md#a-852) [S-1116](tests.md#s-1116) |

## E-mails

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-098"></a>N-098 | Shipping: Send by Email `mail_template_data_delivery_confirmation` | [mail_template_data.xml:3](../../addons/stock/data/mail_template_data.xml#L3) | Different | Companies › Email Confirmation | Built and switched off on purpose; what is still to do before it is switched on stands in the Inventory report |   |

## Timed actions

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="n-099"></a>N-099 | Stock Account: Inventory Valuation Closing `ir_cron_post_stock_valuation` | [stock_account_data.xml:7](../../addons/stock_account/data/stock_account_data.xml#L7) | Other module | Companies › Inventory Period; Accounting Reports | There: built by Casimir |   |
| <a id="n-100"></a>N-100 | Procurement: run scheduler `ir_cron_scheduler_action` | [stock_sequence_data.xml:46](../../addons/stock/data/stock_sequence_data.xml#L46) | Same | Workflows at 05:10, 05:30 and 06:00; Inventory Operations › Stock Metrics › Run Scheduler |   | [A-2016](tests.md#a-2016) [S-1137](tests.md#s-1137) |

## Technical, not counted

| No. | Odoo 19 | Where in Odoo | Why |
|---|---|---|---|
| N-045 | Delivery Methods `ir.module.module.action_view_delivery_methods` | [ir_module_module_views.xml:40](../../addons/delivery/views/ir_module_module_views.xml#L40) | Belongs to Odoo's list of modules |
| N-054 | Inventory `action_view_inventory_tree` | [stock_quant_views.xml:4](../../addons/stock/views/stock_quant_views.xml#L4) | Opens the menu Physical Inventory |
| N-055 | Inventory `action_view_quants` | [stock_quant_views.xml:213](../../addons/stock/views/stock_quant_views.xml#L213) | Opens the menu Locations |
| N-058 | Replenishment `action_replenishment` | [stock_orderpoint_views.xml:209](../../addons/stock/views/stock_orderpoint_views.xml#L209) | Opens the menu Replenishment |
| N-065 | stock.click_dashboard_graph `click_dashboard_graph` | [stock_picking_views.xml:525](../../addons/stock/views/stock_picking_views.xml#L525) | Technical |
| N-066 | stock.method_action_picking_tree_incoming `method_action_picking_tree_incoming` | [stock_picking_views.xml:532](../../addons/stock/views/stock_picking_views.xml#L532) | Opens the menu |
| N-067 | stock.method_action_picking_tree_internal `method_action_picking_tree_internal` | [stock_picking_views.xml:546](../../addons/stock/views/stock_picking_views.xml#L546) | Opens the menu |
| N-068 | stock.method_action_picking_tree_outgoing `method_action_picking_tree_outgoing` | [stock_picking_views.xml:539](../../addons/stock/views/stock_picking_views.xml#L539) | Opens the menu |
| N-070 | Install Barcode `action_install_barcode` | [stock_picking_views.xml:658](../../addons/stock/views/stock_picking_views.xml#L658) | Installs an Odoo module |
