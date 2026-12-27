# Same as in Odoo, but not tested

[Back to the overview](README.md). 44 items. They stand in the app and look like Odoo's, but no test shows that they work. They are part of the acceptance test (part 8).

| No. | Odoo 19 | In EMS | Remark |
|---|---|---|---|
| [A-052](a-menus-and-settings.md#a-052) | `default_picking_policy` | Companies › Quotations › Shipping Policy |   |
| [A-061](a-menus-and-settings.md#a-061) | `horizon_days` | Companies › Replenishment Horizon |   |
| [A-077](a-menus-and-settings.md#a-077) | `stock_move_email.stock_move_email_validation` | Companies › Email Confirmation | Switched off on purpose until Li Wei decides; the e-mail with the switch on is not tested |
| [C-057](c-transfers.md#c-057) | Next Transfer `stock.picking.action_next_transfer` | Transfers › Next Transfers |   |
| [C-298](c-transfers.md#c-298) | A product that is added by hand to a confirmed transfer is confirmed with it | Transfers › Operations |   |
| [E-168](e-stock-and-counts.md#e-168) | You cannot delete a scrap which is done. | Scrap | The rule stands in the app: a done scrap is locked and cannot be deleted; deleting was not tried |
| [F-005](f-products-and-forecast.md#f-005) | Locations `product.product.%(action_view_quants)d` | Product Variants › Stock by Location | A list on the form |
| [F-006](f-products-and-forecast.md#f-006) | History `product.product.%(stock_move_line_action)d` | Product Variants › Moves History | A list on the form |
| [F-009](f-products-and-forecast.md#f-009) | Min: Max: `product.product.action_view_orderpoints` | Product Variants › Reordering Rules | A list on the form |
| [F-011](f-products-and-forecast.md#f-011) | In: Out: `product.product.action_view_stock_move_lines` | Product Variants › Moves History | A list on the form |
| [F-016](f-products-and-forecast.md#f-016) | `product.template.action_open_quants` | Products › Stock by Location | A list on the form |
| [F-018](f-products-and-forecast.md#f-018) | Min: Max: `product.template.action_view_orderpoints` | Products › Reordering Rules | A list on the form |
| [F-020](f-products-and-forecast.md#f-020) | In: Out: `product.template.action_view_stock_move_lines` | Products › Moves History | A list on the form |
| [F-030](f-products-and-forecast.md#f-030) | Stock Variation `product.category.account_stock_variation_id` | Product Categories › Stock Variation |   |
| [F-031](f-products-and-forecast.md#f-031) | Reserve Packagings `product.category.packaging_reserve_method` | Product Categories › Reserve Packagings |   |
| [F-037](f-products-and-forecast.md#f-037) | Force Removal Strategy `product.category.removal_strategy_id` | Product Categories › Force Removal Strategy |   |
| [F-038](f-products-and-forecast.md#f-038) | Routes `product.category.route_ids` | Product Categories › Routes |   |
| [F-045](f-products-and-forecast.md#f-045) | Product `product.product.display_name` | Product Variants › Display Name |   |
| [G-026](g-lots-and-expiry.md#g-026) | Create Date `stock.lot.create_date` | Lots & Serial Numbers › Created On |   |
| [H-028](h-places-and-packages.md#h-028) | View `stock.package.history.action_show_package` | Package History › Package | A link |
| [H-198](h-places-and-packages.md#h-198) | CHECK(width>=0.0) \| Width must be positive | Package Types | The rule stands in the app: sizes and weights must be positive; tried for one size only |
| [H-199](h-places-and-packages.md#h-199) | CHECK(packaging_length>=0.0) \| Length must be positive | Package Types | The rule stands in the app: sizes and weights must be positive; tried for one size only |
| [H-200](h-places-and-packages.md#h-200) | CHECK(max_weight>=0.0) \| Max Weight must be positive | Package Types | The rule stands in the app: sizes and weights must be positive; tried for one size only |
| [I-146](i-routes-and-replenishment.md#i-146) | UserError(error) | Product Variants › Replenish |   |
| [J-074](j-delivery-methods.md#j-074) | You can not update the shipping costs on an order where it was already invoiced! The following delivery lines (product, invoiced quantity and price) have already been processed: | Orders › Add Shipping |   |
| [K-022](k-valuation.md#k-022) | Variation Account `account.account.account_stock_variation_id` | Chart of Accounts › Variation Account |   |
| [L-019](l-sales-and-purchase.md#l-019) | Move `purchase.order.move_ids` | Purchase Order Lines › Stock Moves |   |
| [L-020](l-sales-and-purchase.md#l-020) | On Time Rate `purchase.order.on_time_rate` | Purchase Orders › On-Time Delivery |   |
| [L-025](l-sales-and-purchase.md#l-025) | Reservation `purchase.order.line.move_ids` | Purchase Order Lines › Stock Moves |   |
| [L-031](l-sales-and-purchase.md#l-031) | On-time Rate `res.partner.on_time_rate` | Contacts › On-time Rate |   |
| [L-041](l-sales-and-purchase.md#l-041) | Expected Date `sale.order.expected_date` | Orders › Expected Delivery |   |
| [L-057](l-sales-and-purchase.md#l-057) | The days a vendor was on time | Contacts › On-time Rate |   |
| [L-059](l-sales-and-purchase.md#l-059) | People are told when an order is lowered after shipping began | Orders; Transfers | The open delivery is lowered with the order; an activity says what to bring back |
| [L-070](l-sales-and-purchase.md#l-070) | The ordered quantity of a sale order line cannot be decreased below the amount already delivered. Instead, create a return in your inventory. | Order Lines › Quantity | A rule with Odoo's sentence stands in the app (read on 27 Dec); Inventory has not tried it yet |
| [N-037](n-prints-and-rights.md#n-037) | Stock User Sales Orders Line `sale_order_line_rule_stock_user` | Role Inventory User | Reads the lines of the orders |
| [N-074](n-prints-and-rights.md#n-074) | Serial Number `maintenance.equipment.serial_no` | Equipment › Serial Number |   |
| [N-079](n-prints-and-rights.md#n-079) | Location Barcode `action_report_location_barcode` | Locations › Location Barcode (print) |   |
| [N-083](n-prints-and-rights.md#n-083) | Package Barcode with Contents `action_report_package_barcode` | Packages › Package Contents (print) |   |
| [N-095](n-prints-and-rights.md#n-095) | Operation type (PDF) `action_report_picking_type_label` | Operation Types › Operation Type Barcode (print) |   |
| [P-003](p-paid-parts.md#p-003) | A box counts as its whole content (barcode of the packaging) | Barcode › Scan Screen |   |
| [P-040](p-paid-parts.md#p-040) | GS1 label: product, lot and quantity in one scan | Barcode › Scan Screen |   |
| [P-053](p-paid-parts.md#p-053) | Operation analysis: Moves lines count by operation | Inventory Reporting (Moves by Operation Type) |   |
| [P-077](p-paid-parts.md#p-077) | Scanners that type like a keyboard (Zebra, Honeywell, Datalogic, USB, Bluetooth) | Barcode › Scan Screen | The box takes what is typed and Enter; no scanner was tried |
| [P-083](p-paid-parts.md#p-083) | Type the lot or serial number (pencil) | Barcode › Scan Screen | On receipts |
